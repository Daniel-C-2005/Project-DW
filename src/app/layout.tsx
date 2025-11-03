import './globals.css'
import React from 'react'

export const metadata = {
  title: 'NotebookLM',
  description: 'Tu asistente inteligente para documentos con IA'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen bg-dark-bg text-dark-text">
        {children}
      </body>
    </html>
  )
}
