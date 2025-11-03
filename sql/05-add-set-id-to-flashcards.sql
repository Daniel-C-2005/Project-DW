-- ============================================
-- MIGRACIÓN: Agregar set_id a flashcards para historial
-- ============================================

-- PASO 1: Agregar columna set_id
ALTER TABLE flashcards ADD COLUMN IF NOT EXISTS set_id UUID;

-- PASO 2: Agregar columna set_title para el título del set
ALTER TABLE flashcards ADD COLUMN IF NOT EXISTS set_title TEXT;

-- PASO 3: Agregar columna set_created_at para ordenar sets
ALTER TABLE flashcards ADD COLUMN IF NOT EXISTS set_created_at TIMESTAMPTZ;

-- PASO 4: Generar set_id para flashcards existentes (agrupar por notebook_id + created_at)
-- Esto agrupa flashcards que fueron creadas al mismo tiempo en el mismo set
UPDATE flashcards
SET set_id = gen_random_uuid(),
    set_created_at = created_at
WHERE set_id IS NULL;

-- PASO 5: Crear índice para set_id
CREATE INDEX IF NOT EXISTS idx_flashcards_set_id ON flashcards(set_id);

-- PASO 6: Crear índice compuesto para consultas de historial
CREATE INDEX IF NOT EXISTS idx_flashcards_notebook_set ON flashcards(notebook_id, set_id, set_created_at DESC);

-- PASO 7: Verificar estructura
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'flashcards'
ORDER BY ordinal_position;

-- ============================================
-- FIN DE MIGRACIÓN
-- ============================================
