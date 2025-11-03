'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Book, Trash2, X } from 'lucide-react'

interface Notebook {
  id: string
  title: string
  description: string | null
  created_at: string
  updated_at: string
}

export default function NotebooksPage() {
  const router = useRouter()
  const [notebooks, setNotebooks] = useState<Notebook[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [newNotebook, setNewNotebook] = useState({ title: '', description: '' })

  useEffect(() => {
    fetchNotebooks()
  }, [])

  const fetchNotebooks = async () => {
    try {
      const res = await fetch('/api/notebooks')
      if (!res.ok) throw new Error(res.statusText)
      const data = await res.json()
      setNotebooks(data)
    } catch (error) {
      console.error('Error fetching notebooks:', error)
    } finally {
      setLoading(false)
    }
  }

  const createNotebook = async () => {
    if (!newNotebook.title.trim()) return

    try {
      const res = await fetch('/api/notebooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNotebook),
      })

      if (!res.ok) throw new Error(res.statusText)

      const created = await res.json()
      setNotebooks([created, ...notebooks])
      setShowModal(false)
      setNewNotebook({ title: '', description: '' })
      
      // Redirigir al notebook recién creado
      router.push(`/dashboard/notebooks/${created.id}`)
    } catch (error) {
      console.error('Error creating notebook:', error)
      alert('Error al crear notebook')
    }
  }

  const deleteNotebook = async (id: string) => {
    if (!confirm('¿Eliminar este notebook?')) return

    try {
      const res = await fetch(`/api/notebooks/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(res.statusText)
      setNotebooks(notebooks.filter(n => n.id !== id))
    } catch (error) {
      console.error('Error deleting notebook:', error)
      alert('Error al eliminar notebook')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-dark-muted">Cargando notebooks...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-dark-text">Mis Notebooks</h1>
            <p className="text-dark-muted mt-1">Organiza tus documentos y estudia con IA</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            Nuevo Notebook
          </button>
        </div>

        {/* Notebooks Grid */}
        {notebooks.length === 0 ? (
          <div className="text-center py-20 bg-dark-surface border border-dark-border rounded-xl">
            <Book className="w-16 h-16 text-dark-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-dark-text mb-2">No tienes notebooks aún</h3>
            <p className="text-dark-muted mb-6">Crea tu primer notebook para comenzar a estudiar con IA</p>
            <button
              onClick={() => setShowModal(true)}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg transition-colors inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Crear Notebook
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notebooks.map((notebook) => (
              <div
                key={notebook.id}
                className="bg-dark-surface border border-dark-border rounded-lg p-6 hover:border-primary-700 transition-all cursor-pointer group"
              >
                <div
                  onClick={() => router.push(`/dashboard/notebooks/${notebook.id}`)}
                  className="flex-1"
                >
                  <div className="flex items-start justify-between mb-3">
                    <Book className="w-8 h-8 text-primary-500" />
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteNotebook(notebook.id)
                      }}
                      className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  <h3 className="text-lg font-semibold text-dark-text mb-2 line-clamp-2 hover:text-primary-400 transition-colors">
                    {notebook.title}
                  </h3>
                  {notebook.description && (
                    <p className="text-dark-muted text-sm line-clamp-3 mb-4">
                      {notebook.description}
                    </p>
                  )}
                  <p className="text-xs text-dark-muted">
                    Creado: {new Date(notebook.created_at).toLocaleDateString('es-ES')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Crear Notebook */}
        {showModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dark-surface border border-dark-border rounded-xl max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-dark-text">Crear Nuevo Notebook</h2>
                <button
                  onClick={() => {
                    setShowModal(false)
                    setNewNotebook({ title: '', description: '' })
                  }}
                  className="p-2 hover:bg-dark-hover rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-dark-muted" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-dark-text mb-1">
                    Título *
                  </label>
                  <input
                    type="text"
                    value={newNotebook.title}
                    onChange={(e) => setNewNotebook({ ...newNotebook, title: e.target.value })}
                    placeholder="Ej: Biología Celular"
                    className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-text mb-1">
                    Descripción (opcional)
                  </label>
                  <textarea
                    value={newNotebook.description}
                    onChange={(e) => setNewNotebook({ ...newNotebook, description: e.target.value })}
                    placeholder="Describe el contenido de este notebook..."
                    rows={3}
                    className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowModal(false)
                    setNewNotebook({ title: '', description: '' })
                  }}
                  className="flex-1 px-4 py-2 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={createNotebook}
                  disabled={!newNotebook.title.trim()}
                  className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Crear
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
