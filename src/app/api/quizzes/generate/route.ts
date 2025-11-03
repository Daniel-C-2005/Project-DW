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

    const { notebookId, documentIds, questionCount = 5 } = await req.json()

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

    // Generar quiz con GPT-4
    const prompt = `Analiza el siguiente contenido educativo y genera ${questionCount} preguntas de opción múltiple.

FORMATO JSON REQUERIDO (responde SOLO con el JSON, sin explicaciones):
{
  "questions": [
    {
      "question": "Pregunta clara y específica",
      "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
      "correct_answer": 0,
      "explanation": "Breve explicación de por qué es correcta"
    }
  ]
}

REGLAS:
- Preguntas claras y sin ambigüedad
- 4 opciones por pregunta (A, B, C, D)
- correct_answer es el índice (0-3) de la opción correcta
- Opciones plausibles pero solo una correcta
- Explicación concisa (1-2 líneas)
- Cubrir diferentes aspectos del contenido
- Dificultad variada (fácil, media, difícil)

CONTENIDO:
${content}

Responde SOLO con el JSON válido.`

    console.log('🧠 Generando quiz con IA...')

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Eres un experto en crear evaluaciones educativas. Generas preguntas de opción múltiple efectivas y bien diseñadas. Respondes siempre en JSON válido.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.8,
      max_tokens: 3000,
    })

    const responseText = completion.choices[0].message.content || '{}'
    console.log('📊 Respuesta de IA:', responseText.substring(0, 150))

    // Parsear JSON
    let quizData
    try {
      quizData = JSON.parse(responseText)
    } catch (parseError) {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        quizData = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('No se pudo parsear la respuesta de IA')
      }
    }

    if (!quizData.questions || !Array.isArray(quizData.questions)) {
      throw new Error('Formato de respuesta inválido')
    }

    // Generar set_id único para este conjunto de quiz
    const setId = crypto.randomUUID()
    const setCreatedAt = new Date().toISOString()
    
    // Crear título del set basado en los documentos
    const documentTitles = documents.map((d: any) => d.title || d.file_name).join(', ')
    const setTitle = documentTitles.length > 50 
      ? documentTitles.substring(0, 50) + '...' 
      : documentTitles

    // Guardar en la base de datos
    const questionsToInsert = quizData.questions.map((q: any, index: number) => ({
      notebook_id: notebookId,
      user_id: user.id,
      set_id: setId,
      set_title: setTitle,
      set_created_at: setCreatedAt,
      question: q.question,
      options: q.options,
      correct_answer: q.correct_answer,
      explanation: q.explanation || null,
      order_index: index,
    }))

    const { data: savedQuestions, error: saveError } = await supabase
      .from('quizzes')
      .insert(questionsToInsert)
      .select()

    if (saveError) {
      console.error('Error guardando quiz:', saveError)
      return NextResponse.json({ error: 'Error al guardar quiz' }, { status: 500 })
    }

    console.log(`✅ ${savedQuestions.length} preguntas generadas y guardadas`)

    return NextResponse.json({
      success: true,
      questions: savedQuestions,
      count: savedQuestions.length,
    })

  } catch (error: any) {
    console.error('❌ Error generando quiz:', error)
    return NextResponse.json(
      { error: error.message || 'Error al generar quiz' },
      { status: 500 }
    )
  }
}
