import { NextResponse } from 'next/server'
import { createClient, supabaseAdmin } from '@/lib/supabase/server'

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const documentId = params.id

    // Obtener documento para verificar ownership y obtener storage_path
    const { data: doc } = await supabaseAdmin
      .from('documents')
      .select('user_id, storage_path')
      .eq('id', documentId)
      .single()

    if (!doc) {
      return NextResponse.json({ error: 'Documento no encontrado' }, { status: 404 })
    }

    if (doc.user_id !== user.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    // Eliminar archivo de storage
    if (doc.storage_path) {
      await supabaseAdmin.storage
        .from('documents')
        .remove([doc.storage_path])
    }

    // Eliminar chunks (cascade debería hacerlo automáticamente)
    await supabaseAdmin
      .from('document_chunks')
      .delete()
      .eq('document_id', documentId)

    // Eliminar documento de DB
    const { error: deleteError } = await supabaseAdmin
      .from('documents')
      .delete()
      .eq('id', documentId)

    if (deleteError) throw deleteError

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Delete error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
