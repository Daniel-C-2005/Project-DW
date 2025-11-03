import 'server-only';
import { supabaseAdmin } from './supabase/server';

const API_KEY = process.env.GOOGLE_AI_API_KEY || '';
if (!API_KEY) console.warn('⚠️ Falta GOOGLE_AI_API_KEY en variables de entorno');

type EmbedResponse = { embedding?: { values?: number[] } };

export async function embedText(text: string): Promise<number[]> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${API_KEY}`;
  const payload = {
    model: 'models/text-embedding-004',
    content: { parts: [{ text }] },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`Embedding failed ${res.status}: ${t}`);
  }

  const data = (await res.json()) as EmbedResponse;
  const emb = data.embedding?.values ?? [];
  if (!emb.length) throw new Error('Embedding vacio');
  return emb;
}

// ✨ NUEVA: Generar respuesta de chat con Gemini (sin OpenAI)
export async function generateChatWithGemini(
  question: string,
  systemPrompt: string = 'Eres un asistente inteligente y útil.'
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;
  
  const payload = {
    contents: [{
      parts: [{
        text: `${systemPrompt}\n\nPregunta del usuario: ${question}`
      }]
    }],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024,
    }
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`Gemini chat failed ${res.status}: ${t}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sin respuesta';
  return text;
}

// Buscar chunks similares en un notebook específico
export async function searchSimilarChunks(query: string, notebookId: string, limit = 5) {
  try {
    console.log(`🔍 Buscando en notebook: ${notebookId}`)
    
    // Generar embedding de la pregunta
    const queryEmbedding = await embedText(query);
    console.log(`✅ Embedding generado: ${queryEmbedding.length} dimensiones`)

    // Buscar chunks similares usando la función SQL
    const { data, error } = await supabaseAdmin.rpc('match_document_chunks', {
      query_embedding: queryEmbedding,
      match_threshold: 0.3, // Bajamos el threshold para ser menos restrictivo
      match_count: limit,
      filter_user_id: null,
      filter_notebook_id: notebookId
    });

    if (error) {
      console.error('❌ Error en RPC:', error);
      throw error;
    }

    console.log(`✅ RPC exitoso, chunks encontrados: ${data?.length || 0}`)
    return data || [];
  } catch (error) {
    console.error('❌ Search error:', error);
    return [];
  }
}
