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

    const { notebookId, userContext, documentIds } = await req.json()

    if (!notebookId) {
      return NextResponse.json({ error: 'notebookId requerido' }, { status: 400 })
    }

    let contentToAnalyze = ''

    // Si el usuario proporcionó un contexto específico, úsalo
    if (userContext && userContext.trim().length > 0) {
      console.log('📝 Usando contexto proporcionado por el usuario')
      contentToAnalyze = userContext
    } else {
      // Si no, obtener contenido de los documentos
      console.log('📚 Obteniendo contenido de documentos del notebook')
      
      let query = supabase
        .from('documents')
        .select('id, title, file_name')
        .eq('notebook_id', notebookId)
        .eq('status', 'ready')

      // Si se especificaron documentos específicos, filtrar por ellos
      if (documentIds && documentIds.length > 0) {
        console.log(`📄 Filtrando por ${documentIds.length} documento(s) específico(s)`)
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
        .limit(50)

      if (chunksError || !chunks) {
        return NextResponse.json({ error: 'Error al obtener contenido' }, { status: 500 })
      }

      contentToAnalyze = chunks.map((c: any) => c.content).join('\n\n').substring(0, 8000)
    }

    // Generar mapa mental con GPT-4
    const prompt = `Analiza el siguiente contenido y genera un mapa mental jerárquico en formato JSON.

El mapa debe tener:
- Un nodo central con el tema principal
- Nodos de segundo nivel con conceptos clave (máximo 5)
- Cada concepto clave debe tener subnodos con detalles específicos (2-4 subnodos cada uno)

Formato JSON requerido:
{
  "title": "Título del tema principal",
  "nodes": [
    {
      "id": "1",
      "label": "Concepto Clave 1",
      "level": 1,
      "children": [
        { "id": "1.1", "label": "Detalle 1", "level": 2 },
        { "id": "1.2", "label": "Detalle 2", "level": 2 }
      ]
    },
    {
      "id": "2",
      "label": "Concepto Clave 2",
      "level": 1,
      "children": [...]
    }
  ]
}

CONTENIDO:
${contentToAnalyze}

Responde SOLO con el JSON, sin explicaciones.`

    console.log('🧠 Generando mapa mental con IA...')

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Eres un experto en análisis de contenido y creación de mapas mentales. Respondes siempre en JSON válido.'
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
    console.log('📊 Respuesta de IA:', responseText.substring(0, 200))

    // Parsear JSON
    let mindmapData
    try {
      mindmapData = JSON.parse(responseText)
    } catch (parseError) {
      // Si falla, intentar extraer JSON del texto
      const jsonMatch = responseText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        mindmapData = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('No se pudo parsear la respuesta de IA')
      }
    }

    // Guardar en la base de datos
    const { data: savedMindmap, error: saveError } = await supabase
      .from('mindmaps')
      .insert({
        notebook_id: notebookId,
        user_id: user.id,
        title: mindmapData.title || 'Mapa Mental',
        data: mindmapData,  // Usar 'data' en lugar de 'content'
      })
      .select()
      .single()

    if (saveError) {
      console.error('Error guardando mapa:', saveError)
      return NextResponse.json({ error: 'Error al guardar' }, { status: 500 })
    }

    console.log('✅ Mapa mental generado y guardado')

    return NextResponse.json({
      success: true,
      mindmap: savedMindmap,
    })

  } catch (error: any) {
    console.error('❌ Error generando mapa mental:', error)
    return NextResponse.json(
      { error: error.message || 'Error al generar mapa mental' },
      { status: 500 }
    )
  }
}
