import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

if (!process.env.OPENAI_API_KEY) {
  console.warn('Falta OPENAI_API_KEY en .env.local');
}

export async function generateChatResponse(q: string, sys = 'Eres un asistente util.') {
  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: sys },
      { role: 'user', content: q }
    ],
  });

  return completion.choices[0]?.message?.content || 'Sin respuesta.';
}
