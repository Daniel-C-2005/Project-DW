import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const notebookId = searchParams.get('notebookId')
    
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    let query = supabase
      .from('documents')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (notebookId) {
      query = query.eq('notebook_id', notebookId)
    }

    const { data: documents, error } = await query

    if (error) throw error

    return NextResponse.json(documents || [])
  } catch (error: any) {
    console.error('Error fetching documents:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
