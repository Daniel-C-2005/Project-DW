import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/server'
import { embedText } from '@/lib/gemini'
import pdf from 'pdf-parse'

// ⚡ OPTIMIZADO: Configurar timeout máximo
export const maxDuration = 60 // Requiere Vercel Pro, sino usa 10

export async function POST(req: Request) {
  try {
    const { documentId } = await req.json()
    if (!documentId) {
      return NextResponse.json({ error: 'documentId required' }, { status: 400 })
    }

    // Get document
    const { data: doc } = await supabaseAdmin
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .single()

    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    // Download from storage
    const { data: fileData, error: downloadError } = await supabaseAdmin.storage
      .from('documents')
      .download(doc.storage_path)

    if (downloadError) throw downloadError

    // Parse PDF
    const buffer = Buffer.from(await fileData.arrayBuffer())
    const pdfData = await pdf(buffer)
    const text = pdfData.text

    // ⚡ OPTIMIZACIÓN 1: Limitar tamaño del documento
    const MAX_TEXT_LENGTH = 50000 // ~50 páginas
    const textToProcess = text.substring(0, MAX_TEXT_LENGTH)
    
    if (text.length > MAX_TEXT_LENGTH) {
      console.warn(`⚠️ Documento truncado de ${text.length} a ${MAX_TEXT_LENGTH} caracteres`)
    }

    // Chunk text
    const chunks: string[] = []
    const chunkSize = 800 // ⚡ Reducido de 1000 para más velocidad
    const overlap = 150 // ⚡ Reducido de 200
    
    for (let i = 0; i < textToProcess.length; i += chunkSize - overlap) {
      chunks.push(textToProcess.slice(i, i + chunkSize))
    }

    console.log(`📄 Procesando ${chunks.length} chunks...`)

    // ⚡ OPTIMIZACIÓN 2: Procesar en lotes paralelos (batch de 5)
    const BATCH_SIZE = 5
    const chunksToInsert: any[] = []

    for (let batchStart = 0; batchStart < chunks.length; batchStart += BATCH_SIZE) {
      const batchEnd = Math.min(batchStart + BATCH_SIZE, chunks.length)
      const batch = chunks.slice(batchStart, batchEnd)
      
      console.log(`⚡ Procesando batch ${batchStart / BATCH_SIZE + 1}/${Math.ceil(chunks.length / BATCH_SIZE)}`)

      // Generar embeddings en paralelo para el batch
      const embeddingPromises = batch.map(chunk => embedText(chunk))
      const embeddings = await Promise.all(embeddingPromises)

      // Preparar datos para inserción batch
      batch.forEach((chunk, idx) => {
        const chunkData: any = {
          document_id: documentId,
          content: chunk,
          embedding: embeddings[idx],
          chunk_index: batchStart + idx
        }
        
        if (doc.notebook_id) {
          chunkData.notebook_id = doc.notebook_id
        }
        
        chunksToInsert.push(chunkData)
      })
    }

    // ⚡ OPTIMIZACIÓN 3: Insertar todos los chunks de una vez
    console.log('💾 Guardando chunks en base de datos...')
    const { error: insertError } = await supabaseAdmin
      .from('document_chunks')
      .insert(chunksToInsert)

    if (insertError) throw insertError

    // Update document status
    await supabaseAdmin
      .from('documents')
      .update({ status: 'ready' })
      .eq('id', documentId)

    console.log(`✅ Documento procesado exitosamente (${chunks.length} chunks)`)

    return NextResponse.json({ 
      success: true,
      chunks_processed: chunks.length,
      truncated: text.length > MAX_TEXT_LENGTH
    })
  } catch (error: any) {
    console.error('❌ Process error:', error)
    
    // Marcar documento como fallido
    try {
      const { documentId } = await req.json()
      await supabaseAdmin
        .from('documents')
        .update({ status: 'failed' })
        .eq('id', documentId)
    } catch {}

    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
