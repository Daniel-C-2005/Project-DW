'use client'
import React from 'react'

type Props = {
  role: 'user' | 'assistant'
  content: string
}

export function ChatMessage({ role, content }: Props) {
  const isUser = role === 'user'
  
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[70%] rounded-lg px-4 py-3 ${
        isUser 
          ? 'bg-sky-600 text-white' 
          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
      }`}>
        <div className="text-sm whitespace-pre-wrap">{content}</div>
      </div>
    </div>
  )
}

export default ChatMessage
