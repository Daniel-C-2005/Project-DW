import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(req.url)
    const setId = searchParams.get('setId')
    
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    let query = supabase
      .from('quizzes')
      .select('*')
      .eq('notebook_id', id)
      .eq('user_id', user.id)
    
    // Si se proporciona setId, filtrar por ese set específico
    if (setId) {
      query = query.eq('set_id', setId)
    }
    
    const { data: questions, error } = await query.order('order_index', { ascending: true })

    if (error) {
      console.error('Error fetching quiz:', error)
      return NextResponse.json({ error: 'Error al obtener quiz' }, { status: 500 })
    }

    return NextResponse.json(questions || [])
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
