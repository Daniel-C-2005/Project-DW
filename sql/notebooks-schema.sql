-- NOTEBOOKS SCHEMA
-- Ejecutar esto en Supabase SQL Editor

-- 1. Tabla de Notebooks
CREATE TABLE IF NOT EXISTS notebooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Asociar documentos a notebooks
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS notebook_id UUID REFERENCES notebooks(id) ON DELETE CASCADE;

-- 3. Asociar chunks a notebooks
ALTER TABLE document_chunks 
ADD COLUMN IF NOT EXISTS notebook_id UUID REFERENCES notebooks(id) ON DELETE CASCADE;

-- 4. Tabla de Mapas Mentales
CREATE TABLE IF NOT EXISTS mindmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notebook_id UUID REFERENCES notebooks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  data JSONB NOT NULL, -- Nodes y edges de React Flow
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabla de Flashcards
CREATE TABLE IF NOT EXISTS flashcards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notebook_id UUID REFERENCES notebooks(id) ON DELETE CASCADE,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  difficulty INTEGER DEFAULT 0, -- 0=new, 1=easy, 2=medium, 3=hard
  next_review TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabla de Quizzes
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notebook_id UUID REFERENCES notebooks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  questions JSONB NOT NULL, -- Array de preguntas con respuestas
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabla de Transcripciones
CREATE TABLE IF NOT EXISTS transcriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notebook_id UUID REFERENCES notebooks(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  transcript TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies para Notebooks
ALTER TABLE notebooks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notebooks"
  ON notebooks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own notebooks"
  ON notebooks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notebooks"
  ON notebooks FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notebooks"
  ON notebooks FOR DELETE
  USING (auth.uid() = user_id);

-- RLS para Mindmaps
ALTER TABLE mindmaps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage mindmaps in own notebooks"
  ON mindmaps FOR ALL
  USING (
    notebook_id IN (
      SELECT id FROM notebooks WHERE user_id = auth.uid()
    )
  );

-- RLS para Flashcards
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage flashcards in own notebooks"
  ON flashcards FOR ALL
  USING (
    notebook_id IN (
      SELECT id FROM notebooks WHERE user_id = auth.uid()
    )
  );

-- RLS para Quizzes
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage quizzes in own notebooks"
  ON quizzes FOR ALL
  USING (
    notebook_id IN (
      SELECT id FROM notebooks WHERE user_id = auth.uid()
    )
  );

-- RLS para Transcriptions
ALTER TABLE transcriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage transcriptions in own notebooks"
  ON transcriptions FOR ALL
  USING (
    notebook_id IN (
      SELECT id FROM notebooks WHERE user_id = auth.uid()
    )
  );

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_notebooks_user ON notebooks(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_notebook ON documents(notebook_id);
CREATE INDEX IF NOT EXISTS idx_chunks_notebook ON document_chunks(notebook_id);
CREATE INDEX IF NOT EXISTS idx_mindmaps_notebook ON mindmaps(notebook_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_notebook ON flashcards(notebook_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_review ON flashcards(next_review);
