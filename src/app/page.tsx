import React from 'react'
import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-6 max-w-md">
        <h1 className="text-4xl font-bold">RAG Chat</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Chat inteligente con búsqueda semántica en tus documentos
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/login" className="px-6 py-3 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition">
            Iniciar sesión
          </Link>
          <Link href="/register" className="px-6 py-3 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            Registrarse
          </Link>
        </div>
      </div>
    </div>
  )
}
