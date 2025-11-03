import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// GET all mindmaps for a user
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const notebookId = searchParams.get('notebookId')

    let query = supabase
      .from('mindmaps')
      .select('*')
      .eq('user_id', user.id)

    if (notebookId) {
      query = query.eq('notebook_id', notebookId)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json(data || [])
  } catch (error: any) {
    console.error('Error obteniendo mindmaps:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
