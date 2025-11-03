-- ====================================
-- FIX: Agregar chunk_index a document_chunks
-- ====================================
-- Ejecutar en Supabase SQL Editor

ALTER TABLE document_chunks 
ADD COLUMN IF NOT EXISTS chunk_index INTEGER DEFAULT 0;

-- Verificar columnas
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'document_chunks' 
ORDER BY ordinal_position;
