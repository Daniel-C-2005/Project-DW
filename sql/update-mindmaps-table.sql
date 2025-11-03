-- Verificar estructura actual
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'mindmaps';

-- Agregar columnas faltantes si no existen
ALTER TABLE mindmaps 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS content JSONB;

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_mindmaps_user_id ON mindmaps(user_id);
CREATE INDEX IF NOT EXISTS idx_mindmaps_notebook_id ON mindmaps(notebook_id);

-- Actualizar políticas RLS
ALTER TABLE mindmaps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own mindmaps" ON mindmaps;
CREATE POLICY "Users can view their own mindmaps" ON mindmaps
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create mindmaps" ON mindmaps;
CREATE POLICY "Users can create mindmaps" ON mindmaps
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own mindmaps" ON mindmaps;
CREATE POLICY "Users can update their own mindmaps" ON mindmaps
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own mindmaps" ON mindmaps;
CREATE POLICY "Users can delete their own mindmaps" ON mindmaps
  FOR DELETE USING (auth.uid() = user_id);
