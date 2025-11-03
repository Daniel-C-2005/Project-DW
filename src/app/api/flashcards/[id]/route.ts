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
      .from('flashcards')
      .select('*')
      .eq('notebook_id', id)
      .eq('user_id', user.id)
    
    // Si se proporciona setId, filtrar por ese set específico
    if (setId) {
      query = query.eq('set_id', setId)
    }
    
    const { data: flashcards, error } = await query.order('order_index', { ascending: true })

    if (error) {
      console.error('Error fetching flashcards:', error)
      return NextResponse.json({ error: 'Error al obtener flashcards' }, { status: 500 })
    }

    return NextResponse.json(flashcards || [])
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

// Actualizar dificultad de una flashcard
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { flashcardId, difficulty } = await req.json()
    
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    console.log('📝 Actualizando flashcard:', { flashcardId, difficulty, userId: user.id })

    // Primero obtener el review_count actual
    const { data: currentCard, error: fetchError } = await supabase
      .from('flashcards')
      .select('review_count')
      .eq('id', flashcardId)
      .eq('user_id', user.id)
      .single()

    if (fetchError) {
      console.error('Error fetching flashcard:', fetchError)
      return NextResponse.json({ error: 'Flashcard no encontrada' }, { status: 404 })
    }

    const { data: updatedCard, error } = await supabase
      .from('flashcards')
      .update({
        difficulty,
        last_reviewed: new Date().toISOString(),
        review_count: (currentCard?.review_count || 0) + 1,
      })
      .eq('id', flashcardId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('Error updating flashcard:', error)
      return NextResponse.json({ error: 'Error al actualizar' }, { status: 500 })
    }

    console.log('✅ Flashcard actualizada:', updatedCard)

    return NextResponse.json({ success: true, flashcard: updatedCard })
  } catch (error) {
    console.error('❌ Error:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
