-- ============================================
-- FIX: Corregir columnas de tabla quizzes
-- ============================================

-- Eliminar columnas incorrectas si existen
ALTER TABLE quizzes DROP COLUMN IF EXISTS title CASCADE;
ALTER TABLE quizzes DROP COLUMN IF EXISTS questions CASCADE;

-- Agregar columnas correctas
ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS question TEXT NOT NULL DEFAULT '';
ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS options TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE quizzes ADD COLUMN IF NOT EXISTS correct_answer INTEGER NOT NULL DEFAULT 0;

-- Verificar estructura final
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'quizzes'
ORDER BY ordinal_position;

-- ============================================
-- FIN DE FIX
-- ============================================
