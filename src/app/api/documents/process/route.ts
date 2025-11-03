import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/server'
import { embedText } from '@/lib/gemini'
import pdf from 'pdf-parse'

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

    // Chunk text
    const chunks: string[] = []
    const chunkSize = 1000
    const overlap = 200
    
    for (let i = 0; i < text.length; i += chunkSize - overlap) {
      chunks.push(text.slice(i, i + chunkSize))
    }

    // Generate embeddings and insert chunks
    for (let i = 0; i < chunks.length; i++) {
      const embedding = await embedText(chunks[i])
      
      const chunkData: any = {
        document_id: documentId,
        content: chunks[i],
        embedding,
        chunk_index: i
      }
      
      if (doc.notebook_id) {
        chunkData.notebook_id = doc.notebook_id
      }
      
      await supabaseAdmin.from('document_chunks').insert(chunkData)
    }

    // Update document status
    await supabaseAdmin
      .from('documents')
      .update({ status: 'ready' })
      .eq('id', documentId)

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Process error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
