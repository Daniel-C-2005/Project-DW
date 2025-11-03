"use client"
import React, { useState } from 'react'
import { ChatMessage } from '@/components/ui/ChatMessage'
import { Button } from '@/components/ui/Button'

type Message = { role: 'user' | 'assistant'; text: string }

export default function ChatPage() {
  const [query, setQuery] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false)

  async function onSend(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    
    const userMessage = query
    setMessages(prev => [...prev, { role: 'user', text: userMessage }])
    setLoading(true)
    setQuery('')

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: userMessage })
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: 'Error desconocido' }))
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          text: `❌ Error: ${errorData.error || res.statusText}` 
        }])
        setLoading(false)
        return
      }

      // Leer la respuesta como texto plano
      const responseText = await res.text()
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: responseText 
      }])
      
    } catch (error: any) {
      console.error('Error en chat:', error)
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: `❌ Error: ${error.message || 'Error al procesar la solicitud'}` 
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Chat</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Pregunta sobre tus documentos subidos
        </p>
      </div>

      <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 overflow-y-auto mb-4">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-400 dark:text-slate-500">
            <p>Haz una pregunta para comenzar...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((m, i) => (
              <ChatMessage key={i} role={m.role} content={m.text} />
            ))}
          </div>
        )}
      </div>

      <form onSubmit={onSend} className="flex gap-3">
        <input 
          className="flex-1 px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500" 
          value={query} 
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
          placeholder="Escribe tu pregunta..."
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !query.trim()}>
          {loading ? 'Enviando...' : 'Enviar'}
        </Button>
      </form>
    </div>
  )
}
