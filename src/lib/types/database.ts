export type Conversation = {
  id: string
  user_id: string
  title: string
  created_at: string
}

export type Message = {
  id: string
  conversation_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export type Document = {
  id: string
  user_id: string
  title: string
  file_name: string
  file_size: number
  file_type: string
  storage_path: string
  status: 'processing' | 'ready' | 'error'
  created_at: string
}
