-- ====================================
-- FIX: Agregar columnas faltantes a la tabla documents
-- ====================================
-- Ejecutar en Supabase SQL Editor
-- URL: https://supabase.com/dashboard/project/zvkdlkajnabzbegsmlqy/sql/new

ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS title TEXT,
ADD COLUMN IF NOT EXISTS storage_path TEXT,
ADD COLUMN IF NOT EXISTS file_type TEXT,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'processing';

-- Actualizar file_url a nullable ya que ahora usamos storage_path
ALTER TABLE documents 
ALTER COLUMN file_url DROP NOT NULL;

-- Verificar columnas
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'documents' 
ORDER BY ordinal_position;
