import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ notebookId: string }> }
) {
  try {
    const { notebookId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Obtener lista de sets con metadatos
    const { data: sets, error } = await supabase
      .from('flashcards')
      .select('set_id, set_title, set_created_at')
      .eq('notebook_id', notebookId)
      .eq('user_id', user.id)
      .not('set_id', 'is', null)
      .order('set_created_at', { ascending: false })

    if (error) {
      console.error('Error fetching flashcard sets:', error)
      return NextResponse.json({ error: 'Error al obtener sets' }, { status: 500 })
    }

    // Agrupar por set_id y contar
    const setsMap = new Map()
    sets.forEach((card: any) => {
      if (!setsMap.has(card.set_id)) {
        setsMap.set(card.set_id, {
          set_id: card.set_id,
          set_title: card.set_title || 'Sin título',
          set_created_at: card.set_created_at,
          count: 0,
        })
      }
      setsMap.get(card.set_id).count++
    })

    const setsArray = Array.from(setsMap.values())

    return NextResponse.json(setsArray)
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
