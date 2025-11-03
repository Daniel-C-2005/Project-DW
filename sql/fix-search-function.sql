-- ====================================
-- FIX: Actualizar función de búsqueda para filtrar por notebook
-- ====================================
-- Ejecutar en Supabase SQL Editor

-- Eliminar función anterior si existe
DROP FUNCTION IF EXISTS match_document_chunks(vector(768), float, int, uuid, uuid);

-- Crear función actualizada con filtro por notebook
CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding vector(768),
  match_threshold float DEFAULT 0.5,
  match_count int DEFAULT 10,
  filter_user_id uuid DEFAULT NULL,
  filter_notebook_id uuid DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  document_id uuid,
  content text,
  metadata jsonb,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    document_chunks.id,
    document_chunks.document_id,
    document_chunks.content,
    document_chunks.metadata,
    1 - (document_chunks.embedding <=> query_embedding) as similarity
  FROM document_chunks
  INNER JOIN documents ON document_chunks.document_id = documents.id
  WHERE 
    (filter_user_id IS NULL OR documents.user_id = filter_user_id)
    AND (filter_notebook_id IS NULL OR document_chunks.notebook_id = filter_notebook_id)
    AND 1 - (document_chunks.embedding <=> query_embedding) > match_threshold
  ORDER BY document_chunks.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
