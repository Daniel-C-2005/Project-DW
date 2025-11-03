'use client'
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export function Sidebar() {
  const pathname = usePathname()

  const links = [
    { href: '/dashboard/notebooks', label: 'Notebooks', icon: '📚' },
    { href: '/dashboard/chat', label: 'Chat', icon: '💬' },
    { href: '/dashboard/documents', label: 'Documentos', icon: '📄' }
  ]

  async function handleLogout() {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return (
    <aside className="w-64 bg-dark-surface border-r border-dark-border flex flex-col">
      <div className="p-6 border-b border-dark-border">
        <h2 className="text-xl font-bold text-dark-text flex items-center gap-2">
          <span className="text-primary-500">📚</span>
          NotebookLM
        </h2>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {links.map(link => {
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? 'bg-primary-900/30 text-primary-400 border border-primary-800'
                  : 'text-dark-muted hover:bg-dark-hover hover:text-dark-text'
              }`}
            >
              <span className="text-xl">{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-dark-border">
        <button
          onClick={handleLogout}
          className="w-full px-4 py-2 text-sm text-dark-muted hover:bg-dark-hover hover:text-dark-text rounded-lg transition"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
