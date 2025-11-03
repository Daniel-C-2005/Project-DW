'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, MessageSquare, FileText, Network, Brain, HelpCircle, Mic, Trash2 } from 'lucide-react'
import PDFViewer from '@/components/PDFViewer'
import MindMapViewer from '@/components/MindMapViewer'
import FlashcardViewer from '@/components/FlashcardViewer'
import QuizViewer from '@/components/QuizViewer'

interface Notebook {
  id: string
  title: string
  description: string | null
  created_at: string
}

type TabType = 'chat' | 'documents' | 'mindmap' | 'flashcards' | 'quiz' | 'audio'

export default function NotebookPage() {
  const params = useParams()
  const router = useRouter()
  const [notebook, setNotebook] = useState<Notebook | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('documents')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      fetchNotebook()
    }
  }, [params.id])

  const fetchNotebook = async () => {
    try {
      const res = await fetch(`/api/notebooks/${params.id}`)
      if (!res.ok) throw new Error(res.statusText)
      const data = await res.json()
      setNotebook(data)
    } catch (error) {
      console.error('Error fetching notebook:', error)
      alert('Error al cargar el notebook')
      router.push('/dashboard/notebooks')
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'documents' as TabType, label: 'Documentos', icon: FileText },
    { id: 'chat' as TabType, label: 'Chat', icon: MessageSquare },
    { id: 'mindmap' as TabType, label: 'Mapa Mental', icon: Network },
    { id: 'flashcards' as TabType, label: 'Flashcards', icon: Brain },
    { id: 'quiz' as TabType, label: 'Quiz', icon: HelpCircle },
    { id: 'audio' as TabType, label: 'Audio', icon: Mic },
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-dark-muted">Cargando notebook...</p>
        </div>
      </div>
    )
  }

  if (!notebook) return null

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-dark-surface border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => router.push('/dashboard/notebooks')}
            className="flex items-center gap-2 text-dark-muted hover:text-dark-text mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver a Notebooks
          </button>
          
          <div>
            <h1 className="text-2xl font-bold text-dark-text">{notebook.title}</h1>
            {notebook.description && (
              <p className="text-dark-muted mt-1">{notebook.description}</p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-4 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-400'
                    : 'border-transparent text-dark-muted hover:text-dark-text'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'documents' && <DocumentsTab notebookId={notebook.id} />}
        {activeTab === 'chat' && <ChatTab notebookId={notebook.id} />}
        {activeTab === 'mindmap' && <MindmapTab notebookId={notebook.id} />}
        {activeTab === 'flashcards' && <FlashcardsTab notebookId={notebook.id} />}
        {activeTab === 'quiz' && <QuizTab notebookId={notebook.id} notebook={notebook} />}
        {activeTab === 'audio' && <AudioTab notebookId={notebook.id} />}
      </div>
    </div>
  )
}

// Placeholder components for each tab
function DocumentsTab({ notebookId }: { notebookId: string }) {
  const [documents, setDocuments] = useState<any[]>([])
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [viewingDocument, setViewingDocument] = useState<any | null>(null)

  useEffect(() => {
    fetchDocuments()
  }, [notebookId])

  const fetchDocuments = async () => {
    try {
      const res = await fetch(`/api/documents?notebookId=${notebookId}`)
      if (res.ok) {
        const data = await res.json()
        setDocuments(data)
      }
    } catch (error) {
      console.error('Error fetching documents:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('notebookId', notebookId)

    try {
      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      })

      if (res.ok) {
        const data = await res.json()
        await fetchDocuments() // Recargar lista
        
        // Procesar automáticamente
        const processRes = await fetch('/api/documents/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ documentId: data.document.id })
        })
        
        if (processRes.ok) {
          alert('¡Documento subido y procesado!')
          await fetchDocuments() // Actualizar status
        } else {
          alert('Documento subido, pero error al procesar')
        }
      } else {
        alert('Error al subir documento')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al subir documento')
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8 text-dark-muted">Cargando documentos...</div>
  }

  return (
    <div className="bg-dark-surface border border-dark-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-dark-text">Documentos</h2>
        <label className="cursor-pointer bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors">
          {uploading ? 'Subiendo...' : '+ Subir PDF'}
          <input
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={handleFileUpload}
            disabled={uploading}
          />
        </label>
      </div>

      {documents.length === 0 ? (
        <div className="border-2 border-dashed border-dark-border rounded-lg p-8 text-center">
          <FileText className="w-12 h-12 text-dark-muted mx-auto mb-2" />
          <p className="text-dark-text">No hay documentos aún</p>
          <p className="text-sm text-dark-muted">Sube un PDF para comenzar</p>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => (
            <button
              key={doc.id}
              onClick={() => setViewingDocument(doc)}
              className="w-full flex items-center justify-between p-4 border border-dark-border rounded-lg hover:bg-dark-hover transition text-left"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-primary-500" />
                <div>
                  <p className="font-medium text-dark-text hover:text-primary-400">{doc.title || doc.file_name}</p>
                  <p className="text-sm text-dark-muted">
                    {new Date(doc.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <span className="text-xs text-dark-muted">
                {doc.status === 'ready' ? '✅ Procesado' : '⏳ Procesando...'}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* PDF Viewer Modal */}
      {viewingDocument && (
        <PDFViewer
          documentId={viewingDocument.id}
          fileName={viewingDocument.title || viewingDocument.file_name}
          onClose={() => setViewingDocument(null)}
        />
      )}
    </div>
  )
}

function ChatTab({ notebookId }: { notebookId: string }) {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessions, setSessions] = useState<any[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [showSessions, setShowSessions] = useState(false)

  useEffect(() => {
    fetchSessions()
  }, [notebookId])

  const fetchSessions = async () => {
    try {
      const res = await fetch(`/api/chat/sessions?notebookId=${notebookId}`)
      if (res.ok) {
        const data = await res.json()
        setSessions(data)
      }
    } catch (error) {
      console.error('Error fetching sessions:', error)
    }
  }

  const loadSession = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/chat/sessions/${sessionId}`)
      if (res.ok) {
        const data = await res.json()
        setMessages(data.messages || [])
        setCurrentSessionId(sessionId)
        setShowSessions(false)
      }
    } catch (error) {
      console.error('Error loading session:', error)
    }
  }

  const deleteSession = async (sessionId: string) => {
    if (!confirm('¿Eliminar esta conversación?')) return
    
    try {
      const res = await fetch('/api/chat/sessions', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })
      
      if (res.ok) {
        setSessions(sessions.filter(s => s.id !== sessionId))
        if (currentSessionId === sessionId) {
          setMessages([])
          setCurrentSessionId(null)
        }
      }
    } catch (error) {
      console.error('Error deleting session:', error)
    }
  }

  const startNewChat = () => {
    setMessages([])
    setCurrentSessionId(null)
    setShowSessions(false)
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages([...messages, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const res = await fetch('/api/chat/notebook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMessage, 
          notebookId,
          sessionId: currentSessionId 
        })
      })

      if (!res.ok) throw new Error('Error en el chat')

      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }])
      
      // Actualizar sessionId si es nueva
      if (data.sessionId && !currentSessionId) {
        setCurrentSessionId(data.sessionId)
        fetchSessions() // Recargar lista de sesiones
      }
    } catch (error) {
      console.error('Error:', error)
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: '❌ Error al procesar tu pregunta. Intenta de nuevo.' 
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-dark-surface border border-dark-border rounded-lg p-6 flex gap-4 h-[600px]">
      {/* Sidebar de conversaciones */}
      <div className={`${showSessions ? 'w-64' : 'w-12'} transition-all border-r border-dark-border flex flex-col`}>
        <button
          onClick={() => setShowSessions(!showSessions)}
          className="p-2 hover:bg-dark-hover rounded-lg mb-2"
          title={showSessions ? 'Ocultar historial' : 'Mostrar historial'}
        >
          <MessageSquare className="w-5 h-5 text-dark-muted" />
        </button>
        
        {showSessions && (
          <>
            <button
              onClick={startNewChat}
              className="mb-4 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm transition-colors"
            >
              + Nueva conversación
            </button>
            
            <div className="flex-1 overflow-y-auto space-y-2">
              {sessions.length === 0 ? (
                <p className="text-xs text-dark-muted text-center py-4">Sin historial</p>
              ) : (
                sessions.map((session) => (
                  <div
                    key={session.id}
                    className={`group relative p-2 rounded-lg hover:bg-dark-hover cursor-pointer ${
                      currentSessionId === session.id ? 'bg-primary-900/30' : ''
                    }`}
                  >
                    <button
                      onClick={() => loadSession(session.id)}
                      className="w-full text-left"
                    >
                      <p className="text-sm font-medium truncate text-dark-text">{session.title}</p>
                      <p className="text-xs text-dark-muted">
                        {new Date(session.updated_at).toLocaleDateString('es-ES')}
                      </p>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteSession(session.id)
                      }}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 hover:bg-red-900/20 rounded"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3 h-3 text-red-400" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* Chat principal */}
      <div className="flex-1 flex flex-col">
        <h2 className="text-xl font-semibold mb-4 text-dark-text">Chat con IA</h2>
      
      {/* Messages */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-4 border border-dark-border rounded-lg p-4 bg-dark-bg">
        {messages.length === 0 ? (
          <div className="text-center text-dark-muted mt-20">
            <MessageSquare className="w-12 h-12 mx-auto mb-2" />
            <p>Pregunta sobre los documentos de este notebook</p>
            <p className="text-sm mt-2">Ejemplo: "¿Cuál es el tema principal?" o "Resume el contenido"</p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  msg.role === 'user'
                    ? 'bg-primary-600 text-white'
                    : 'bg-dark-surface border border-dark-border text-dark-text'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-dark-surface border border-dark-border rounded-lg px-4 py-2">
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce [animation-delay:150ms]"></div>
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce [animation-delay:300ms]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu pregunta..."
          className="flex-1 px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '...' : 'Enviar'}
        </button>
      </form>
    </div>
    </div>
  )
}

function MindmapTab({ notebookId }: { notebookId: string }) {
  const [mindmaps, setMindmaps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [selectedMindmap, setSelectedMindmap] = useState<any | null>(null)
  const [showContextModal, setShowContextModal] = useState(false)
  const [showDocumentModal, setShowDocumentModal] = useState(false)
  const [userContext, setUserContext] = useState('')
  const [documents, setDocuments] = useState<any[]>([])
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([])

  useEffect(() => {
    fetchMindmaps()
    fetchDocuments()
  }, [notebookId])

  const fetchDocuments = async () => {
    try {
      const res = await fetch(`/api/documents?notebookId=${notebookId}`)
      if (res.ok) {
        const data = await res.json()
        setDocuments(data.filter((d: any) => d.status === 'ready'))
      }
    } catch (error) {
      console.error('Error fetching documents:', error)
    }
  }

  const fetchMindmaps = async () => {
    try {
      const res = await fetch(`/api/mindmap/${notebookId}`)
      if (res.ok) {
        const data = await res.json()
        setMindmaps(data)
        if (data.length > 0 && !selectedMindmap) {
          setSelectedMindmap(data[0])
        }
      }
    } catch (error) {
      console.error('Error fetching mindmaps:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateMindmap = async (contextText?: string, docIds?: string[]) => {
    setGenerating(true)
    setShowContextModal(false)
    setShowDocumentModal(false)
    
    try {
      const res = await fetch('/api/mindmap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          notebookId,
          userContext: contextText || userContext,
          documentIds: docIds || selectedDocuments
        })
      })

      if (res.ok) {
        const result = await res.json()
        await fetchMindmaps()
        setUserContext('')
        setSelectedDocuments([])
        // Seleccionar el nuevo mapa generado
        if (result.mindmap) {
          setSelectedMindmap(result.mindmap)
        }
      } else {
        const error = await res.json()
        alert(error.error || 'Error al generar mapa mental')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al generar mapa mental')
    } finally {
      setGenerating(false)
    }
  }

  const toggleDocumentSelection = (docId: string) => {
    setSelectedDocuments(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    )
  }

  if (loading) {
    return (
      <div className="bg-dark-surface border border-dark-border rounded-lg p-6">
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-dark-muted">Cargando mapas mentales...</p>
        </div>
      </div>
    )
  }

  if (!selectedMindmap) {
    return (
      <div className="grid grid-cols-12 gap-4 h-[calc(100vh-12rem)]">
        {/* Sidebar con historial */}
        <div className="col-span-3 bg-dark-surface border border-dark-border rounded-lg overflow-hidden flex flex-col">
          <div className="p-4 border-b border-dark-border">
            <h3 className="font-semibold text-dark-text mb-3">Mapas Mentales</h3>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setShowDocumentModal(true)}
                disabled={generating || documents.length === 0}
                className="w-full bg-dark-hover hover:bg-dark-border text-dark-text px-3 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
              >
                📄 Desde documentos
              </button>
              <button
                onClick={() => setShowContextModal(true)}
                disabled={generating}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white px-3 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
              >
                ✏️ Tema personalizado
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            <div className="text-center py-8 px-4">
              <Network className="w-12 h-12 text-dark-muted mx-auto mb-2" />
              <p className="text-dark-muted text-sm">No hay mapas aún</p>
            </div>
          </div>
        </div>

        {/* Área del mapa - estado vacío */}
        <div className="col-span-9 bg-dark-surface border border-dark-border rounded-lg overflow-hidden">
          <div className="flex items-center justify-center h-full p-8">
            <div className="text-center max-w-md">
              <Network className="w-20 h-20 text-dark-muted mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-dark-text mb-2">
                Crea tu primer mapa mental
              </h3>
              <p className="text-dark-muted mb-6">
                Genera mapas conceptuales interactivos desde tus documentos o escribe un tema personalizado
              </p>
            </div>
          </div>
        </div>

        {/* Modales */}
        {showContextModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dark-surface border border-dark-border rounded-xl max-w-2xl w-full p-6">
              <h3 className="text-2xl font-bold text-dark-text mb-2">Tema Personalizado</h3>
              <p className="text-dark-muted text-sm mb-6">
                Escribe sobre qué quieres generar el mapa mental
              </p>
              
              <textarea
                value={userContext}
                onChange={(e) => setUserContext(e.target.value)}
                placeholder="Ejemplo: Los 7 Pilares del Éxito: Actitud positiva, Metas claras, Persistencia, Aprendizaje continuo, Disciplina, Networking, Salud física y mental..."
                rows={10}
                className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none mb-4"
                autoFocus
              />

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowContextModal(false)
                    setUserContext('')
                  }}
                  className="flex-1 px-4 py-2.5 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => generateMindmap()}
                  disabled={!userContext.trim() || generating}
                  className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generating ? 'Generando...' : 'Generar Mapa'}
                </button>
              </div>
            </div>
          </div>
        )}

        {showDocumentModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dark-surface border border-dark-border rounded-xl max-w-2xl w-full p-6 max-h-[80vh] flex flex-col">
              <h3 className="text-2xl font-bold text-dark-text mb-2">Selecciona Documentos</h3>
              <p className="text-dark-muted text-sm mb-6">
                Elige uno o más documentos para generar el mapa mental
              </p>
              
              <div className="flex-1 overflow-y-auto mb-6 space-y-2">
                {documents.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-dark-muted">No hay documentos procesados</p>
                  </div>
                ) : (
                  documents.map((doc) => (
                    <label
                      key={doc.id}
                      className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                        selectedDocuments.includes(doc.id)
                          ? 'bg-primary-600/10 border-primary-500'
                          : 'bg-dark-bg border-dark-border hover:border-dark-hover'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedDocuments.includes(doc.id)}
                        onChange={() => toggleDocumentSelection(doc.id)}
                        className="mt-1 w-4 h-4 text-primary-600 bg-dark-bg border-dark-border rounded focus:ring-primary-500 focus:ring-2"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-dark-text font-medium truncate">{doc.title}</p>
                        <p className="text-xs text-dark-muted mt-1">{doc.file_name}</p>
                      </div>
                    </label>
                  ))
                )}
              </div>

              <div className="flex gap-3 border-t border-dark-border pt-4">
                <button
                  onClick={() => {
                    setShowDocumentModal(false)
                    setSelectedDocuments([])
                  }}
                  className="flex-1 px-4 py-2.5 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => generateMindmap(undefined, selectedDocuments)}
                  disabled={selectedDocuments.length === 0 || generating}
                  className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generating ? 'Generando...' : `Generar (${selectedDocuments.length})`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-12 gap-4 h-[calc(100vh-12rem)]">
      {/* Sidebar con historial */}
      <div className="col-span-3 bg-dark-surface border border-dark-border rounded-lg overflow-hidden flex flex-col">
        <div className="p-4 border-b border-dark-border">
          <h3 className="font-semibold text-dark-text mb-3">Mapas Mentales</h3>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setShowDocumentModal(true)}
              disabled={generating || documents.length === 0}
              className="w-full bg-dark-hover hover:bg-dark-border text-dark-text px-3 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
            >
              📄 Desde documentos
            </button>
            <button
              onClick={() => setShowContextModal(true)}
              disabled={generating}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white px-3 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
            >
              ✏️ Tema personalizado
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="space-y-2">
            {mindmaps.map((map) => (
              <button
                key={map.id}
                onClick={() => setSelectedMindmap(map)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                  selectedMindmap?.id === map.id
                    ? 'bg-primary-600/20 border border-primary-500/30'
                    : 'hover:bg-dark-hover border border-transparent'
                }`}
              >
                <p className="text-sm font-medium text-dark-text truncate">
                  {map.title}
                </p>
                <p className="text-xs text-dark-muted mt-1">
                  {new Date(map.created_at).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Área del mapa */}
      <div className="col-span-9 bg-dark-surface border border-dark-border rounded-lg overflow-hidden flex flex-col">
        <div className="p-4 border-b border-dark-border">
          <h2 className="text-xl font-semibold text-dark-text">
            {selectedMindmap.title}
          </h2>
          <p className="text-sm text-dark-muted">
            {new Date(selectedMindmap.created_at).toLocaleDateString('es-ES', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>
        <div className="flex-1">
          <MindMapViewer data={selectedMindmap.data} />
        </div>
      </div>

      {/* Modal para contexto personalizado */}
      {showContextModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark-surface border border-dark-border rounded-xl max-w-2xl w-full p-6">
            <h3 className="text-2xl font-bold text-dark-text mb-2">Tema Personalizado</h3>
            <p className="text-dark-muted text-sm mb-6">
              Escribe sobre qué quieres generar el mapa mental
            </p>
            
            <textarea
              value={userContext}
              onChange={(e) => setUserContext(e.target.value)}
              placeholder="Ejemplo: Los 7 Pilares del Éxito: Actitud positiva, Metas claras, Persistencia, Aprendizaje continuo, Disciplina, Networking, Salud física y mental..."
              rows={10}
              className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none mb-4"
              autoFocus
            />

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowContextModal(false)
                  setUserContext('')
                }}
                className="flex-1 px-4 py-2.5 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => generateMindmap()}
                disabled={!userContext.trim() || generating}
                className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating ? 'Generando...' : 'Generar Mapa'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para seleccionar documentos */}
      {showDocumentModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark-surface border border-dark-border rounded-xl max-w-2xl w-full p-6 max-h-[80vh] flex flex-col">
            <h3 className="text-2xl font-bold text-dark-text mb-2">Selecciona Documentos</h3>
            <p className="text-dark-muted text-sm mb-6">
              Elige uno o más documentos para generar el mapa mental
            </p>
            
            <div className="flex-1 overflow-y-auto mb-6 space-y-2">
              {documents.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-dark-muted">No hay documentos procesados</p>
                </div>
              ) : (
                documents.map((doc) => (
                  <label
                    key={doc.id}
                    className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                      selectedDocuments.includes(doc.id)
                        ? 'bg-primary-600/10 border-primary-500'
                        : 'bg-dark-bg border-dark-border hover:border-dark-hover'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedDocuments.includes(doc.id)}
                      onChange={() => toggleDocumentSelection(doc.id)}
                      className="mt-1 w-4 h-4 text-primary-600 bg-dark-bg border-dark-border rounded focus:ring-primary-500 focus:ring-2"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-dark-text font-medium truncate">{doc.title}</p>
                      <p className="text-xs text-dark-muted mt-1">{doc.file_name}</p>
                    </div>
                  </label>
                ))
              )}
            </div>

            <div className="flex gap-3 border-t border-dark-border pt-4">
              <button
                onClick={() => {
                  setShowDocumentModal(false)
                  setSelectedDocuments([])
                }}
                className="flex-1 px-4 py-2.5 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => generateMindmap(undefined, selectedDocuments)}
                disabled={selectedDocuments.length === 0 || generating}
                className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating ? 'Generando...' : `Generar (${selectedDocuments.length})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FlashcardsTab({ notebookId }: { notebookId: string }) {
  const [flashcards, setFlashcards] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [showDocumentModal, setShowDocumentModal] = useState(false)
  const [documents, setDocuments] = useState<any[]>([])
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([])
  const [count, setCount] = useState(10)
  const [sets, setSets] = useState<any[]>([])
  const [currentSetId, setCurrentSetId] = useState<string | null>(null)

  useEffect(() => {
    fetchSets()
    fetchDocuments()
  }, [notebookId])

  useEffect(() => {
    if (currentSetId) {
      fetchFlashcards(currentSetId)
    }
  }, [currentSetId])

  const fetchSets = async () => {
    try {
      const res = await fetch(`/api/flashcards/sets/${notebookId}`)
      if (res.ok) {
        const data = await res.json()
        setSets(data)
        // Cargar el set más reciente automáticamente
        if (data.length > 0 && !currentSetId) {
          setCurrentSetId(data[0].set_id)
        }
      }
    } catch (error) {
      console.error('Error fetching sets:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchDocuments = async () => {
    try {
      const res = await fetch(`/api/documents?notebookId=${notebookId}`)
      if (res.ok) {
        const data = await res.json()
        setDocuments(data.filter((d: any) => d.status === 'ready'))
      }
    } catch (error) {
      console.error('Error fetching documents:', error)
    }
  }

  const fetchFlashcards = async (setId: string) => {
    try {
      const res = await fetch(`/api/flashcards/${notebookId}?setId=${setId}`)
      if (res.ok) {
        const data = await res.json()
        setFlashcards(data)
      }
    } catch (error) {
      console.error('Error fetching flashcards:', error)
    }
  }

  const generateFlashcards = async () => {
    setGenerating(true)
    setShowDocumentModal(false)
    
    try {
      const res = await fetch('/api/flashcards/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          notebookId,
          documentIds: selectedDocuments.length > 0 ? selectedDocuments : undefined,
          count
        })
      })

      if (res.ok) {
        const data = await res.json()
        // Recargar lista de sets
        await fetchSets()
        // Cargar el nuevo set
        if (data.flashcards && data.flashcards.length > 0) {
          setCurrentSetId(data.flashcards[0].set_id)
        }
        setSelectedDocuments([])
      } else {
        const error = await res.json()
        alert(error.error || 'Error al generar flashcards')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al generar flashcards')
    } finally {
      setGenerating(false)
    }
  }

  const deleteSet = async (setId: string) => {
    if (!confirm('¿Eliminar este set de flashcards?')) return
    
    try {
      const res = await fetch(`/api/flashcards/delete/${setId}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        // Si es el set actual, limpiar
        if (currentSetId === setId) {
          setCurrentSetId(null)
          setFlashcards([])
        }
        // Recargar lista
        await fetchSets()
      }
    } catch (error) {
      console.error('Error deleting set:', error)
      alert('Error al eliminar')
    }
  }

  const handleMarkDifficulty = async (flashcardId: string, difficulty: 'easy' | 'medium' | 'hard') => {
    try {
      await fetch(`/api/flashcards/${notebookId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flashcardId, difficulty })
      })
      // Actualizar localmente
      setFlashcards(prev => prev.map(card => 
        card.id === flashcardId 
          ? { ...card, difficulty, review_count: (card.review_count || 0) + 1 }
          : card
      ))
    } catch (error) {
      console.error('Error updating difficulty:', error)
    }
  }

  const toggleDocumentSelection = (docId: string) => {
    setSelectedDocuments(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    )
  }

  if (loading) {
    return (
      <div className="bg-dark-surface border border-dark-border rounded-lg p-6">
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-dark-muted">Cargando flashcards...</p>
        </div>
      </div>
    )
  }

  if (sets.length === 0) {
    return (
      <>
        <div className="bg-dark-surface border border-dark-border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-dark-text">Flashcards</h2>
          <p className="text-dark-muted mb-6">Repasa con tarjetas de estudio generadas por IA</p>
          <div className="border border-dark-border rounded-lg flex items-center justify-center bg-dark-bg p-20">
            <div className="text-center max-w-md">
              <Brain className="w-16 h-16 text-dark-muted mx-auto mb-4" />
              <p className="text-dark-text mb-2">No hay flashcards aún</p>
              <p className="text-dark-muted text-sm mb-6">
                La IA creará tarjetas de estudio con preguntas y respuestas sobre el contenido
              </p>
              <button 
                onClick={() => setShowDocumentModal(true)}
                disabled={generating || documents.length === 0}
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg transition-colors disabled:opacity-50 inline-flex items-center gap-2"
              >
                <Brain className="w-5 h-5" />
                {generating ? 'Generando...' : 'Generar Flashcards'}
              </button>
            </div>
          </div>
        </div>

        {/* Modal para seleccionar documentos */}
        {showDocumentModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dark-surface border border-dark-border rounded-xl max-w-2xl w-full p-6 max-h-[80vh] flex flex-col">
              <h3 className="text-2xl font-bold text-dark-text mb-2">Generar Flashcards</h3>
              <p className="text-dark-muted text-sm mb-4">
                Selecciona documentos y cantidad de tarjetas
              </p>
              
              {/* Selector de cantidad */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-dark-text mb-2">
                  Cantidad de flashcards
                </label>
                <input
                  type="number"
                  value={count}
                  onChange={(e) => setCount(Math.max(5, Math.min(50, parseInt(e.target.value) || 10)))}
                  min="5"
                  max="50"
                  className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <p className="text-xs text-dark-muted mt-1">Entre 5 y 50 tarjetas</p>
              </div>

              {/* Lista de documentos */}
              <div className="flex-1 overflow-y-auto mb-6 space-y-2">
                <p className="text-sm font-medium text-dark-text mb-2">
                  Documentos (opcional - deja vacío para usar todos)
                </p>
                {documents.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-dark-muted">No hay documentos procesados</p>
                  </div>
                ) : (
                  documents.map((doc) => (
                    <label
                      key={doc.id}
                      className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                        selectedDocuments.includes(doc.id)
                          ? 'bg-primary-600/10 border-primary-500'
                          : 'bg-dark-bg border-dark-border hover:border-dark-hover'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedDocuments.includes(doc.id)}
                        onChange={() => toggleDocumentSelection(doc.id)}
                        className="mt-1 w-4 h-4 text-primary-600 bg-dark-bg border-dark-border rounded focus:ring-primary-500 focus:ring-2"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-dark-text font-medium truncate">{doc.title}</p>
                        <p className="text-xs text-dark-muted mt-1">{doc.file_name}</p>
                      </div>
                    </label>
                  ))
                )}
              </div>

              <div className="flex gap-3 border-t border-dark-border pt-4">
                <button
                  onClick={() => {
                    setShowDocumentModal(false)
                    setSelectedDocuments([])
                  }}
                  className="flex-1 px-4 py-2.5 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={generateFlashcards}
                  disabled={generating}
                  className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {generating ? 'Generando...' : 'Generar'}
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    )
  }

  return (
    <div className="grid grid-cols-12 gap-4 h-[calc(100vh-12rem)]">
      {/* Sidebar con historial */}
      <div className="col-span-3 bg-dark-surface border border-dark-border rounded-lg overflow-hidden flex flex-col">
        <div className="p-4 border-b border-dark-border">
          <h3 className="font-semibold text-dark-text mb-3">Sets de Flashcards</h3>
          <button
            onClick={() => setShowDocumentModal(true)}
            disabled={generating}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white px-3 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            ➕ Nuevo Set
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="space-y-2">
            {sets.map((set) => (
              <div
                key={set.set_id}
                className={`group relative rounded-lg border transition-all ${
                  currentSetId === set.set_id
                    ? 'bg-primary-600/20 border-primary-500/30'
                    : 'hover:bg-dark-hover border-transparent'
                }`}
              >
                <button
                  onClick={() => setCurrentSetId(set.set_id)}
                  className="w-full text-left px-3 py-2.5"
                >
                  <p className="text-sm font-medium text-dark-text truncate pr-8">
                    {set.set_title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-dark-muted">
                      {set.count} tarjetas
                    </p>
                    <span className="text-dark-muted">•</span>
                    <p className="text-xs text-dark-muted">
                      {new Date(set.set_created_at).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'short'
                      })}
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => deleteSet(set.set_id)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 rounded transition-all"
                  title="Eliminar set"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Área del visor de flashcards */}
      <div className="col-span-9 bg-dark-surface border border-dark-border rounded-lg overflow-hidden flex flex-col">
        {currentSetId && flashcards.length > 0 ? (
          <>
            <div className="p-4 border-b border-dark-border">
              <h2 className="text-xl font-semibold text-dark-text">
                {sets.find(s => s.set_id === currentSetId)?.set_title || 'Flashcards'}
              </h2>
              <p className="text-sm text-dark-muted">
                {flashcards.length} tarjetas de estudio
              </p>
            </div>
            <div className="flex-1 overflow-hidden">
              <FlashcardViewer 
                flashcards={flashcards} 
                onMarkDifficulty={handleMarkDifficulty}
              />
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-dark-muted">
              <Brain className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>Selecciona un set de flashcards</p>
            </div>
          </div>
        )}
      </div>

      {/* Modal para crear nuevo set */}
      {showDocumentModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark-surface border border-dark-border rounded-xl max-w-2xl w-full p-6 max-h-[80vh] flex flex-col">
            <h3 className="text-2xl font-bold text-dark-text mb-2">Nuevo Set de Flashcards</h3>
            <p className="text-dark-muted text-sm mb-4">
              Selecciona documentos y cantidad de tarjetas
            </p>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-dark-text mb-2">
                Cantidad de flashcards
              </label>
              <input
                type="number"
                value={count}
                onChange={(e) => setCount(Math.max(5, Math.min(50, parseInt(e.target.value) || 10)))}
                min="5"
                max="50"
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <p className="text-xs text-dark-muted mt-1">Entre 5 y 50 tarjetas</p>
            </div>

            <div className="flex-1 overflow-y-auto mb-6 space-y-2">
              <p className="text-sm font-medium text-dark-text mb-2">Documentos (opcional)</p>
              {documents.map((doc) => (
                <label
                  key={doc.id}
                  className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                    selectedDocuments.includes(doc.id)
                      ? 'bg-primary-600/10 border-primary-500'
                      : 'bg-dark-bg border-dark-border hover:border-dark-hover'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedDocuments.includes(doc.id)}
                    onChange={() => toggleDocumentSelection(doc.id)}
                    className="mt-1 w-4 h-4 text-primary-600 bg-dark-bg border-dark-border rounded focus:ring-primary-500 focus:ring-2"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-dark-text font-medium truncate">{doc.title}</p>
                    <p className="text-xs text-dark-muted mt-1">{doc.file_name}</p>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex gap-3 border-t border-dark-border pt-4">
              <button
                onClick={() => {
                  setShowDocumentModal(false)
                  setSelectedDocuments([])
                }}
                className="flex-1 px-4 py-2.5 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={generateFlashcards}
                disabled={generating}
                className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {generating ? 'Generando...' : 'Generar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function QuizTab({ notebookId, notebook }: { notebookId: string; notebook: Notebook }) {
  const [questions, setQuestions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [showDocumentModal, setShowDocumentModal] = useState(false)
  const [documents, setDocuments] = useState<any[]>([])
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([])
  const [questionCount, setQuestionCount] = useState(5)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [finalScore, setFinalScore] = useState(0)

  useEffect(() => {
    fetchQuestions()
    fetchDocuments()
  }, [notebookId])

  const fetchDocuments = async () => {
    try {
      const res = await fetch(`/api/documents?notebookId=${notebookId}`)
      if (res.ok) {
        const data = await res.json()
        setDocuments(data.filter((d: any) => d.status === 'ready'))
      }
    } catch (error) {
      console.error('Error fetching documents:', error)
    }
  }

  const fetchQuestions = async () => {
    try {
      const res = await fetch(`/api/quizzes/${notebookId}`)
      if (res.ok) {
        const data = await res.json()
        setQuestions(data)
      }
    } catch (error) {
      console.error('Error fetching quiz:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateQuiz = async () => {
    setGenerating(true)
    setShowDocumentModal(false)
    
    try {
      const res = await fetch('/api/quizzes/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          notebookId,
          documentIds: selectedDocuments.length > 0 ? selectedDocuments : undefined,
          questionCount
        })
      })

      if (res.ok) {
        await fetchQuestions()
        setSelectedDocuments([])
        setQuizCompleted(false)
      } else {
        const error = await res.json()
        alert(error.error || 'Error al generar quiz')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al generar quiz')
    } finally {
      setGenerating(false)
    }
  }

  const toggleDocumentSelection = (docId: string) => {
    setSelectedDocuments(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    )
  }

  const handleQuizComplete = async (score: number) => {
    setQuizCompleted(true)
    setFinalScore(score)

    // Calcular respuestas correctas e incorrectas
    const correctAnswers = Math.round((score / 100) * questions.length)
    const incorrectAnswers = questions.length - correctAnswers

    // Enviar webhook a n8n (si está configurado)
    try {
      await fetch('/api/webhooks/quiz-completed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notebookId,
          notebookTitle: notebook?.title || 'Sin título',
          quizSetId: questions[0]?.set_id,
          quizSetTitle: questions[0]?.set_title || 'Quiz',
          score,
          totalQuestions: questions.length,
          correctAnswers,
          incorrectAnswers,
          completedAt: new Date().toISOString()
        })
      })
    } catch (error) {
      console.error('Error enviando webhook:', error)
      // No mostramos error al usuario, el webhook es opcional
    }
  }

  const resetQuiz = () => {
    setQuizCompleted(false)
    setFinalScore(0)
  }

  if (loading) {
    return (
      <div className="bg-dark-surface border border-dark-border rounded-lg p-6">
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-dark-muted">Cargando quiz...</p>
        </div>
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <>
        <div className="bg-dark-surface border border-dark-border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-dark-text">Quiz</h2>
          <p className="text-dark-muted mb-6">Evalúa tu conocimiento con preguntas de opción múltiple</p>
          <div className="border border-dark-border rounded-lg flex items-center justify-center bg-dark-bg p-20">
            <div className="text-center max-w-md">
              <HelpCircle className="w-16 h-16 text-dark-muted mx-auto mb-4" />
              <p className="text-dark-text mb-2">No hay quiz aún</p>
              <p className="text-dark-muted text-sm mb-6">
                La IA generará preguntas de opción múltiple para evaluar tu comprensión
              </p>
              <button 
                onClick={() => setShowDocumentModal(true)}
                disabled={generating || documents.length === 0}
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg transition-colors disabled:opacity-50 inline-flex items-center gap-2"
              >
                <HelpCircle className="w-5 h-5" />
                {generating ? 'Generando...' : 'Generar Quiz'}
              </button>
            </div>
          </div>
        </div>

        {/* Modal para seleccionar documentos */}
        {showDocumentModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-dark-surface border border-dark-border rounded-xl max-w-2xl w-full p-6 max-h-[80vh] flex flex-col">
              <h3 className="text-2xl font-bold text-dark-text mb-2">Generar Quiz</h3>
              <p className="text-dark-muted text-sm mb-4">
                Selecciona documentos y cantidad de preguntas
              </p>
              
              {/* Selector de cantidad */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-dark-text mb-2">
                  Cantidad de preguntas
                </label>
                <input
                  type="number"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Math.max(3, Math.min(20, parseInt(e.target.value) || 5)))}
                  min="3"
                  max="20"
                  className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <p className="text-xs text-dark-muted mt-1">Entre 3 y 20 preguntas</p>
              </div>

              {/* Lista de documentos */}
              <div className="flex-1 overflow-y-auto mb-6 space-y-2">
                <p className="text-sm font-medium text-dark-text mb-2">
                  Documentos (opcional - deja vacío para usar todos)
                </p>
                {documents.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-dark-muted">No hay documentos procesados</p>
                  </div>
                ) : (
                  documents.map((doc) => (
                    <label
                      key={doc.id}
                      className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                        selectedDocuments.includes(doc.id)
                          ? 'bg-primary-600/10 border-primary-500'
                          : 'bg-dark-bg border-dark-border hover:border-dark-hover'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedDocuments.includes(doc.id)}
                        onChange={() => toggleDocumentSelection(doc.id)}
                        className="mt-1 w-4 h-4 text-primary-600 bg-dark-bg border-dark-border rounded focus:ring-primary-500 focus:ring-2"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-dark-text font-medium truncate">{doc.title}</p>
                        <p className="text-xs text-dark-muted mt-1">{doc.file_name}</p>
                      </div>
                    </label>
                  ))
                )}
              </div>

              <div className="flex gap-3 border-t border-dark-border pt-4">
                <button
                  onClick={() => {
                    setShowDocumentModal(false)
                    setSelectedDocuments([])
                  }}
                  className="flex-1 px-4 py-2.5 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={generateQuiz}
                  disabled={generating}
                  className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {generating ? 'Generando...' : 'Generar'}
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    )
  }

  if (quizCompleted) {
    return (
      <div className="bg-dark-surface border border-dark-border rounded-lg p-6">
        <div className="max-w-2xl mx-auto text-center py-12">
          <div className={`w-32 h-32 mx-auto mb-6 rounded-full flex items-center justify-center ${
            finalScore >= 70 ? 'bg-green-600/20' : finalScore >= 50 ? 'bg-yellow-600/20' : 'bg-red-600/20'
          }`}>
            <span className={`text-5xl font-bold ${
              finalScore >= 70 ? 'text-green-400' : finalScore >= 50 ? 'text-yellow-400' : 'text-red-400'
            }`}>
              {finalScore}%
            </span>
          </div>
          
          <h2 className="text-3xl font-bold text-dark-text mb-2">
            {finalScore >= 70 ? '¡Excelente trabajo! 🎉' : finalScore >= 50 ? '¡Bien hecho! 👍' : 'Sigue practicando 💪'}
          </h2>
          <p className="text-dark-muted mb-8">
            Respondiste correctamente {Math.round((finalScore / 100) * questions.length)} de {questions.length} preguntas
          </p>

          <div className="flex gap-3 justify-center">
            <button
              onClick={resetQuiz}
              className="px-6 py-3 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
            >
              Reintentar
            </button>
            <button
              onClick={() => setShowDocumentModal(true)}
              disabled={generating}
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              Nuevo Quiz
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col">
      <div className="bg-dark-surface border border-dark-border rounded-lg p-4 mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-dark-text">Quiz</h2>
          <p className="text-sm text-dark-muted">{questions.length} preguntas de opción múltiple</p>
        </div>
        <button
          onClick={() => setShowDocumentModal(true)}
          disabled={generating}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 text-sm"
        >
          {generating ? 'Generando...' : 'Nuevo Quiz'}
        </button>
      </div>

      <div className="flex-1 bg-dark-surface border border-dark-border rounded-lg overflow-hidden">
        <QuizViewer 
          questions={questions} 
          onComplete={handleQuizComplete}
        />
      </div>

      {/* Modal para generar más quizzes */}
      {showDocumentModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark-surface border border-dark-border rounded-xl max-w-2xl w-full p-6 max-h-[80vh] flex flex-col">
            <h3 className="text-2xl font-bold text-dark-text mb-2">Nuevo Quiz</h3>
            <p className="text-dark-muted text-sm mb-4">
              Genera un nuevo conjunto de preguntas
            </p>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-dark-text mb-2">
                Cantidad de preguntas
              </label>
              <input
                type="number"
                value={questionCount}
                onChange={(e) => setQuestionCount(Math.max(3, Math.min(20, parseInt(e.target.value) || 5)))}
                min="3"
                max="20"
                className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="flex-1 overflow-y-auto mb-6 space-y-2">
              <p className="text-sm font-medium text-dark-text mb-2">Documentos</p>
              {documents.map((doc) => (
                <label
                  key={doc.id}
                  className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                    selectedDocuments.includes(doc.id)
                      ? 'bg-primary-600/10 border-primary-500'
                      : 'bg-dark-bg border-dark-border hover:border-dark-hover'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedDocuments.includes(doc.id)}
                    onChange={() => toggleDocumentSelection(doc.id)}
                    className="mt-1 w-4 h-4 text-primary-600 bg-dark-bg border-dark-border rounded focus:ring-primary-500 focus:ring-2"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-dark-text font-medium truncate">{doc.title}</p>
                    <p className="text-xs text-dark-muted mt-1">{doc.file_name}</p>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex gap-3 border-t border-dark-border pt-4">
              <button
                onClick={() => {
                  setShowDocumentModal(false)
                  setSelectedDocuments([])
                }}
                className="flex-1 px-4 py-2.5 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={generateQuiz}
                disabled={generating}
                className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {generating ? 'Generando...' : 'Generar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function AudioTab({ notebookId }: { notebookId: string }) {
  return (
    <div className="bg-dark-surface border border-dark-border rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4 text-dark-text">Transcripción de Audio</h2>
      <p className="text-dark-muted">Sube audios de clases o conferencias para transcribirlos</p>
      <div className="mt-4 border-2 border-dashed border-dark-border rounded-lg p-8 text-center bg-dark-bg">
        <Mic className="w-12 h-12 text-dark-muted mx-auto mb-2" />
        <p className="text-dark-muted">Sube un archivo de audio para transcribir</p>
      </div>
    </div>
  )
}
