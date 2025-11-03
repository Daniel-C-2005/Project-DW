   -- Habilitar pgvector
create extension if not exists vector;

-- Tabla de conversaciones
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  created_at timestamptz default now()
);

-- Tabla de mensajes
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now()
);

-- Tabla de documentos
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  file_name text not null,
  file_size integer not null,
  file_type text not null,
  storage_path text not null,
  status text default 'processing' check (status in ('processing', 'ready', 'error')),
  created_at timestamptz default now()
);

-- Tabla de chunks con embeddings
create table if not exists document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents on delete cascade,
  content text not null,
  embedding vector(768),
  chunk_index integer not null,
  created_at timestamptz default now()
);

-- Índice para búsqueda vectorial
create index if not exists document_chunks_embedding_idx 
on document_chunks using ivfflat (embedding vector_cosine_ops)
with (lists = 100);

-- Función de búsqueda semántica
create or replace function match_chunks(
  query_embedding vector(768),
  match_threshold float default 0.5,
  match_count int default 5
)
returns table (
  id uuid,
  document_id uuid,
  content text,
  similarity float
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  select
    document_chunks.id,
    document_chunks.document_id,
    document_chunks.content,
    1 - (document_chunks.embedding <=> query_embedding) as similarity
  from document_chunks
  where 1 - (document_chunks.embedding <=> query_embedding) > match_threshold
  order by document_chunks.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- Habilitar RLS
alter table conversations enable row level security;
alter table messages enable row level security;
alter table documents enable row level security;
alter table document_chunks enable row level security;

-- Políticas RLS
create policy "Users can view own conversations"
  on conversations for select
  using (auth.uid() = user_id);

create policy "Users can insert own conversations"
  on conversations for insert
  with check (auth.uid() = user_id);

create policy "Users can view own messages"
  on messages for select
  using (conversation_id in (select id from conversations where user_id = auth.uid()));

create policy "Users can insert own messages"
  on messages for insert
  with check (conversation_id in (select id from conversations where user_id = auth.uid()));

create policy "Users can view own documents"
  on documents for select
  using (auth.uid() = user_id);

create policy "Users can insert own documents"
  on documents for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own documents"
  on documents for delete
  using (auth.uid() = user_id);

create policy "Users can view chunks of own documents"
  on document_chunks for select
  using (document_id in (select id from documents where user_id = auth.uid()));
