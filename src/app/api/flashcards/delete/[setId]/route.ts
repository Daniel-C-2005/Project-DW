import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ setId: string }> }
) {
  try {
    const { setId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Eliminar todas las flashcards con este set_id
    const { error } = await supabase
      .from('flashcards')
      .delete()
      .eq('set_id', setId)
      .eq('user_id', user.id)

    if (error) {
      console.error('Error deleting flashcard set:', error)
      return NextResponse.json({ error: 'Error al eliminar set' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
