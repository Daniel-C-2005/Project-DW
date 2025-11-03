import { NextResponse } from 'next/server'
import { supabaseAdmin, createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      console.error('❌ Auth error:', authError?.message || 'User not found')
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    console.log('✅ Usuario autenticado:', user.id, user.email)

    const formData = await req.formData()
    const file = formData.get('file') as File
    const title = (formData.get('title') as string) || 'Untitled'
    const notebookId = formData.get('notebookId') as string | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Verificar tamaño
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 })
    }

    // Subir a Supabase Storage
    // Limpiar el nombre del archivo para evitar caracteres especiales
    const cleanFileName = file.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remover acentos
      .replace(/[^\w\s.-]/g, '') // Remover caracteres especiales excepto espacios, guiones y puntos
      .replace(/\s+/g, '_') // Reemplazar espacios con guiones bajos
    
    const fileName = `${user.id}/${Date.now()}-${cleanFileName}`
    const fileBuffer = await file.arrayBuffer()
    
    console.log('📤 Subiendo archivo:', fileName)
    
    const { error: uploadError } = await supabaseAdmin.storage
      .from('documents')
      .upload(fileName, fileBuffer, {
        contentType: file.type,
        upsert: false
      })

    if (uploadError) {
      console.error('❌ Error subiendo archivo:', uploadError)
      throw uploadError
    }

    console.log('✅ Archivo subido, guardando en DB...')

    // Insertar registro en DB con el user_id real
    const insertData: any = {
      title,
      file_name: file.name,
      file_size: file.size,
      file_type: file.type,
      storage_path: fileName,
      status: 'processing',
      user_id: user.id
    }
    
    if (notebookId) {
      insertData.notebook_id = notebookId
    }

    const { data: doc, error: dbError } = await supabaseAdmin
      .from('documents')
      .insert(insertData)
      .select()
      .single()

    if (dbError) {
      console.error('❌ Error guardando en DB:', dbError)
      throw dbError
    }

    console.log('✅ Documento guardado:', doc.id)
    
    return NextResponse.json({ document: doc })
  } catch (error: any) {
    console.error('❌ Upload error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
