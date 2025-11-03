import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/server'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const notebookId = searchParams.get('notebookId')

    if (!notebookId) {
      return NextResponse.json({ error: 'notebookId required' }, { status: 400 })
    }

    // 1. Verificar documentos en el notebook
    const { data: documents } = await supabaseAdmin
      .from('documents')
      .select('id, title, file_name, status, created_at')
      .eq('notebook_id', notebookId)

    // 2. Verificar chunks
    const { data: chunks } = await supabaseAdmin
      .from('document_chunks')
      .select('id, document_id, embedding, chunk_index, created_at')
      .eq('notebook_id', notebookId)
      .limit(10)

    // 3. Verificar si la función RPC existe
    const { data: functions, error: funcError } = await supabaseAdmin
      .rpc('match_document_chunks', {
        query_embedding: new Array(768).fill(0),
        match_threshold: 0.5,
        match_count: 1,
        filter_user_id: null,
        filter_notebook_id: notebookId
      })

    return NextResponse.json({
      notebookId,
      documents: {
        total: documents?.length || 0,
        list: documents || [],
        processed: documents?.filter(d => d.status === 'ready').length || 0
      },
      chunks: {
        total: chunks?.length || 0,
        hasEmbeddings: chunks?.filter(c => c.embedding !== null).length || 0,
        sample: chunks?.slice(0, 3) || []
      },
      rpcFunction: {
        exists: !funcError,
        error: funcError?.message || null,
        testResult: functions?.length || 0
      }
    })
  } catch (error: any) {
    console.error('Debug error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
