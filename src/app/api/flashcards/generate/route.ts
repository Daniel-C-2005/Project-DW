import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { notebookId, documentIds, count = 10 } = await req.json()

    if (!notebookId) {
      return NextResponse.json({ error: 'notebookId requerido' }, { status: 400 })
    }

    // Obtener contenido de documentos
    console.log('📚 Obteniendo contenido de documentos...')
    
    let query = supabase
      .from('documents')
      .select('id, title, file_name')
      .eq('notebook_id', notebookId)
      .eq('status', 'ready')

    if (documentIds && documentIds.length > 0) {
      console.log(`📄 Filtrando por ${documentIds.length} documento(s)`)
      query = query.in('id', documentIds)
    }

    const { data: documents, error: docsError } = await query

    if (docsError || !documents || documents.length === 0) {
      return NextResponse.json({ error: 'No hay documentos procesados' }, { status: 400 })
    }

    const { data: chunks, error: chunksError } = await supabase
      .from('document_chunks')
      .select('content')
      .in('document_id', documents.map((d: any) => d.id))
      .limit(100)

    if (chunksError || !chunks) {
      return NextResponse.json({ error: 'Error al obtener contenido' }, { status: 500 })
    }

    const content = chunks.map((c: any) => c.content).join('\n\n').substring(0, 12000)

    // Generar flashcards con GPT-4
    const prompt = `Analiza el siguiente contenido educativo y genera ${count} flashcards de estudio.

FORMATO JSON REQUERIDO (responde SOLO con el JSON, sin explicaciones):
{
  "flashcards": [
    {
      "front": "Pregunta o concepto clave",
      "back": "Respuesta clara y concisa"
    }
  ]
}

REGLAS:
- Preguntas claras y específicas
- Respuestas directas (2-4 líneas máximo)
- Cubrir conceptos importantes del contenido
- Variedad de temas
- Formato pregunta-respuesta o concepto-definición

CONTENIDO:
${content}

Responde SOLO con el JSON válido.`

    console.log('🧠 Generando flashcards con IA...')

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Eres un experto en crear material educativo. Generas flashcards efectivas para el estudio. Respondes siempre en JSON válido.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    })

    const responseText = completion.choices[0].message.content || '{}'
    console.log('📊 Respuesta de IA:', responseText.substring(0, 150))

    // Parsear JSON
    let flashcardsData
    try {
      flashcardsData = JSON.parse(responseText)
    } catch (parseError) {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        flashcardsData = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('No se pudo parsear la respuesta de IA')
      }
    }

    if (!flashcardsData.flashcards || !Array.isArray(flashcardsData.flashcards)) {
      throw new Error('Formato de respuesta inválido')
    }

    // Generar set_id único para este conjunto de flashcards
    const setId = crypto.randomUUID()
    const setCreatedAt = new Date().toISOString()
    
    // Crear título del set basado en los documentos
    const documentTitles = documents.map((d: any) => d.title || d.file_name).join(', ')
    const setTitle = documentTitles.length > 50 
      ? documentTitles.substring(0, 50) + '...' 
      : documentTitles

    // Guardar en la base de datos
    const flashcardsToInsert = flashcardsData.flashcards.map((card: any, index: number) => ({
      notebook_id: notebookId,
      user_id: user.id,
      set_id: setId,
      set_title: setTitle,
      set_created_at: setCreatedAt,
      front: card.front,
      back: card.back,
      order_index: index,
      difficulty: null,
      last_reviewed: null,
      review_count: 0,
    }))

    const { data: savedFlashcards, error: saveError } = await supabase
      .from('flashcards')
      .insert(flashcardsToInsert)
      .select()

    if (saveError) {
      console.error('Error guardando flashcards:', saveError)
      return NextResponse.json({ error: 'Error al guardar flashcards' }, { status: 500 })
    }

    console.log(`✅ ${savedFlashcards.length} flashcards generadas y guardadas`)

    return NextResponse.json({
      success: true,
      flashcards: savedFlashcards,
      count: savedFlashcards.length,
    })

  } catch (error: any) {
    console.error('❌ Error generando flashcards:', error)
    return NextResponse.json(
      { error: error.message || 'Error al generar flashcards' },
      { status: 500 }
    )
  }
}
