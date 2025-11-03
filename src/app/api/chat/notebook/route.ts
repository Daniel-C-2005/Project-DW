import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { searchSimilarChunks } from '@/lib/gemini'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { message, notebookId, sessionId } = await req.json()

    if (!message || !notebookId) {
      return NextResponse.json({ error: 'message y notebookId requeridos' }, { status: 400 })
    }

    console.log(`💬 Chat en notebook ${notebookId}: "${message}"`)

    // Primero verificar si hay chunks en este notebook
    const { data: chunkCheck } = await supabase
      .from('document_chunks')
      .select('id')
      .eq('notebook_id', notebookId)
      .limit(1)

    console.log(`🔍 Chunks en notebook: ${chunkCheck?.length || 0}`)

    if (!chunkCheck || chunkCheck.length === 0) {
      return NextResponse.json({
        response: '⚠️ Este notebook no tiene documentos procesados aún. Por favor espera a que los PDFs se procesen (verás "✅ Listo" en la pestaña Documentos) o sube nuevos documentos.',
        sessionId: null
      })
    }

    // Buscar chunks similares SOLO en este notebook
    const relevantChunks = await searchSimilarChunks(message, notebookId)
    
    console.log(`📚 Encontrados ${relevantChunks.length} chunks relevantes`)

    if (relevantChunks.length === 0) {
      return NextResponse.json({
        response: 'No tengo suficiente información en los documentos de este notebook para responder esa pregunta. ¿Podrías subir más documentos relacionados o reformular tu pregunta?',
        sessionId: null
      })
    }

    // Construir contexto
    const context = relevantChunks
      .map((chunk: any, i: number) => `[Documento ${i + 1}]\n${chunk.content}`)
      .join('\n\n---\n\n')

    // Llamar a GPT-4o-mini
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Eres un asistente experto que responde preguntas basándose ÚNICAMENTE en los documentos proporcionados de este notebook.

Reglas importantes:
1. SOLO usa información de los documentos proporcionados
2. Si la información no está en los documentos, di que no lo sabes
3. Cita de qué documento sacas la información (ej: "Según el Documento 1...")
4. Responde en español de forma clara y concisa
5. Si hay información contradictoria entre documentos, menciónalo
6. Estructura tu respuesta con párrafos cortos y bullets cuando sea apropiado

Contexto de los documentos:
${context}`
        },
        {
          role: 'user',
          content: message
        }
      ],
      temperature: 0.3,
      max_tokens: 800
    })

    const response = completion.choices[0]?.message?.content || 'No pude generar una respuesta'

    console.log('✅ Respuesta generada')

    // Guardar en chat_sessions (sessionId viene del request original)
    let chatSessionId = sessionId

    if (!sessionId) {
      // Crear nueva sesión con título generado del primer mensaje
      const title = message.length > 50 ? message.substring(0, 47) + '...' : message
      
      const { data: newSession } = await supabase
        .from('chat_sessions')
        .insert({
          notebook_id: notebookId,
          user_id: user.id,
          title,
          messages: [
            { role: 'user', content: message, timestamp: new Date().toISOString() },
            { role: 'assistant', content: response, timestamp: new Date().toISOString() }
          ]
        })
        .select()
        .single()

      chatSessionId = newSession?.id
    } else {
      // Actualizar sesión existente
      const { data: existingSession } = await supabase
        .from('chat_sessions')
        .select('messages')
        .eq('id', sessionId)
        .single()

      if (existingSession) {
        const updatedMessages = [
          ...(existingSession.messages as any[]),
          { role: 'user', content: message, timestamp: new Date().toISOString() },
          { role: 'assistant', content: response, timestamp: new Date().toISOString() }
        ]

        await supabase
          .from('chat_sessions')
          .update({ messages: updatedMessages })
          .eq('id', sessionId)
      }
    }

    return NextResponse.json({
      response,
      sources: relevantChunks.length,
      sessionId: chatSessionId
    })

  } catch (error: any) {
    console.error('❌ Chat error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
