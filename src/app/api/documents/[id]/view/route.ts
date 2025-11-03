import { NextResponse } from 'next/server'
import { createClient, supabaseAdmin } from '@/lib/supabase/server'

export async function GET(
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

    // Obtener documento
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

    // Generar URL firmada (válida por 1 hora)
    const { data: signedData, error: signError } = await supabaseAdmin.storage
      .from('documents')
      .createSignedUrl(doc.storage_path, 3600) // 1 hora

    if (signError) {
      console.error('Error generating signed URL:', signError)
      throw signError
    }

    return NextResponse.json({ url: signedData.signedUrl })
  } catch (error: any) {
    console.error('View error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
