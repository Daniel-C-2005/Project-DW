-- ============================================
-- MIGRACIÓN: Actualizar tabla mindmaps
-- ============================================

-- 1. Agregar columnas faltantes
ALTER TABLE mindmaps 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS content JSONB,
ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Crear índices para optimizar búsquedas
CREATE INDEX IF NOT EXISTS idx_mindmaps_user_id ON mindmaps(user_id);
CREATE INDEX IF NOT EXISTS idx_mindmaps_notebook_id ON mindmaps(notebook_id);
CREATE INDEX IF NOT EXISTS idx_mindmaps_created_at ON mindmaps(created_at DESC);

-- 3. Habilitar Row Level Security (RLS)
ALTER TABLE mindmaps ENABLE ROW LEVEL SECURITY;

-- 4. Eliminar políticas antiguas si existen
DROP POLICY IF EXISTS "Users can view their own mindmaps" ON mindmaps;
DROP POLICY IF EXISTS "Users can create mindmaps" ON mindmaps;
DROP POLICY IF EXISTS "Users can update their own mindmaps" ON mindmaps;
DROP POLICY IF EXISTS "Users can delete their own mindmaps" ON mindmaps;

-- 5. Crear nuevas políticas RLS
CREATE POLICY "Users can view their own mindmaps" ON mindmaps
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create mindmaps" ON mindmaps
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own mindmaps" ON mindmaps
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own mindmaps" ON mindmaps
  FOR DELETE USING (auth.uid() = user_id);

-- 6. Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_mindmaps_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_mindmaps_updated_at ON mindmaps;
CREATE TRIGGER trigger_update_mindmaps_updated_at
  BEFORE UPDATE ON mindmaps
  FOR EACH ROW
  EXECUTE FUNCTION update_mindmaps_updated_at();

-- 7. Verificar estructura final
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'mindmaps'
ORDER BY ordinal_position;

-- ============================================
-- FIN DE MIGRACIÓN
-- ============================================
-- Copia TODO este código y pégalo en Supabase SQL Editor
-- Luego presiona "Run" o "Ejecutar"
-- ============================================
