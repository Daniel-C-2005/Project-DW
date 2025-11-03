import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// GET flashcards by notebook and set
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const notebookId = searchParams.get('notebookId')
    const setId = searchParams.get('setId')

    if (!notebookId) {
      return NextResponse.json({ error: 'notebookId requerido' }, { status: 400 })
    }

    let query = supabase
      .from('flashcards')
      .select('*')
      .eq('notebook_id', notebookId)
      .eq('user_id', user.id)

    if (setId) {
      query = query.eq('set_id', setId)
    }

    const { data, error } = await query.order('order_index', { ascending: true })

    if (error) throw error

    return NextResponse.json(data || [])
  } catch (error: any) {
    console.error('Error obteniendo flashcards:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
