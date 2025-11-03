import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const body = await req.json()
    const {
      notebookId,
      notebookTitle,
      quizSetId,
      quizSetTitle,
      score,
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      completedAt
    } = body

    // Validar datos requeridos
    if (!notebookId || score === undefined || !totalQuestions) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // Calcular porcentaje
    const percentage = Math.round((correctAnswers / totalQuestions) * 100)

    // Preparar payload para n8n
    const webhookPayload = {
      userId: user.id,
      userEmail: user.email,
      notebook: {
        id: notebookId,
        title: notebookTitle || 'Sin título'
      },
      quiz: {
        setId: quizSetId,
        title: quizSetTitle || 'Quiz sin título'
      },
      results: {
        score: percentage,
        correctAnswers,
        incorrectAnswers,
        totalQuestions,
        passed: percentage >= 70
      },
      completedAt: completedAt || new Date().toISOString(),
      appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    }

    // Enviar a n8n si está configurado
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL
    
    if (n8nWebhookUrl) {
      console.log('📤 Enviando notificación a n8n...')
      
      try {
        const n8nResponse = await fetch(n8nWebhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(webhookPayload)
        })

        if (!n8nResponse.ok) {
          console.error('❌ Error al enviar a n8n:', n8nResponse.statusText)
        } else {
          console.log('✅ Notificación enviada a n8n')
        }
      } catch (n8nError) {
        console.error('❌ Error al conectar con n8n:', n8nError)
        // No fallar si n8n no responde
      }
    } else {
      console.log('ℹ️ N8N_WEBHOOK_URL no configurado, saltando notificación')
    }

    // Siempre retornar success (aunque n8n falle)
    return NextResponse.json({ 
      success: true,
      message: 'Quiz completado',
      webhookSent: !!n8nWebhookUrl
    })

  } catch (error: any) {
    console.error('❌ Error en webhook:', error)
    return NextResponse.json(
      { error: error.message || 'Error interno' },
      { status: 500 }
    )
  }
}
