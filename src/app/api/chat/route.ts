import { generateChatWithGemini } from '@/lib/gemini';
import { supabaseAdmin } from '@/lib/supabase/server';
import { embedText } from '@/lib/gemini';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Función de similitud de coseno
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export async function POST(req: Request) {
  try {
    const { question, notebookId } = await req.json();
    if (!question?.trim()) return new Response('Falta "question"', { status: 400 });

    if (!process.env.GOOGLE_AI_API_KEY) {
      return new Response(JSON.stringify({ error: 'Falta GOOGLE_AI_API_KEY en variables de entorno' }), {
        status: 500, headers: { 'content-type': 'application/json' }
      });
    }

    console.log('Pregunta:', question);
    console.log('NotebookId:', notebookId || 'ninguno (global)');

    // 1. Generar embedding de la pregunta
    console.log('Generando embedding...');
    const qEmbedding = await embedText(question);
    console.log('Embedding generado:', qEmbedding.length, 'dims');

    // 2. Buscar documentos similares (filtrar por notebook si se especifica)
    console.log('Buscando documentos...');
    
    let hits: any[] = []
    
    if (notebookId) {
      // Buscar solo en este notebook
      const { data: chunks, error } = await supabaseAdmin
        .from('document_chunks')
        .select('*')
        .eq('notebook_id', notebookId)
        .limit(10)
      
      if (!error && chunks) {
        // Filtrar manualmente por similitud
        const qEmb = qEmbedding
        hits = chunks
          .map((c: any) => ({
            ...c,
            similarity: cosineSimilarity(qEmb, c.embedding)
          }))
          .filter((c: any) => c.similarity > 0.5)
          .sort((a: any, b: any) => b.similarity - a.similarity)
          .slice(0, 5)
      }
    } else {
      // Busqueda global
      const { data, error: searchError } = await supabaseAdmin.rpc('match_chunks', {
        query_embedding: qEmbedding,
        match_threshold: 0.5,
        match_count: 5
      })
      
      if (!searchError && data) hits = data
    }

    console.log('Documentos encontrados:', hits?.length || 0);

    let systemPrompt = '';

    if (hits && hits.length > 0) {
      // HAY DOCUMENTOS: Usar RAG
      const context = hits
        .map((h: any, i: number) => `[Fragmento ${i + 1}] ${h.content}`)
        .join('\n\n');

      systemPrompt = `Eres un asistente inteligente especializado en responder preguntas basandote en documentos.

INSTRUCCIONES:
- Usa la informacion de los documentos para responder con precision.
- Si la respuesta esta en los documentos, mencionalo naturalmente.
- Se claro, conciso y profesional.
- Responde en espanol.

CONTEXTO DE LOS DOCUMENTOS:
${context}

Responde la pregunta del usuario usando esta informacion.`;

      const answer = await generateChatWithGemini(question.trim(), systemPrompt);
      const response = answer + `\n\n *Basado en ${hits.length} fragmento(s) de tus documentos*`;
      
      console.log('Respuesta RAG generada');
      return new Response(response, { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    } else {
      // NO HAY DOCUMENTOS: Respuesta general
      systemPrompt = `Eres un asistente inteligente y amigable.

INSTRUCCIONES:
- Responde de forma clara y util en espanol.
- Si te preguntan por documentos especificos, sugiere que suban archivos.
- Puedes responder preguntas generales con cortesia.`;

      const answer = await generateChatWithGemini(question.trim(), systemPrompt);
      console.log('Respuesta general generada');
      return new Response(answer, { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  } catch (e: any) {
    console.error('API /api/chat error:', e);
    return new Response(JSON.stringify({ error: e?.message || 'Error interno' }), {
      status: 500, headers: { 'content-type': 'application/json' }
    });
  }
}
