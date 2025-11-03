'use client'
import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase/client'
import { FileText, Trash2 } from 'lucide-react'
import PDFViewer from '@/components/PDFViewer'

interface Document {
  id: string
  title: string
  file_name: string
  file_size: number
  status: string
  created_at: string
}

export default function DocumentsPage() {
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(true)
  const [documents, setDocuments] = useState<Document[]>([])
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [viewingDocument, setViewingDocument] = useState<Document | null>(null)

  useEffect(() => {
    fetchDocuments()
  }, [])

  async function fetchDocuments() {
    try {
      const res = await fetch('/api/documents')
      if (res.ok) {
        const data = await res.json()
        console.log('📥 Documentos obtenidos:', data)
        // El endpoint retorna el array directamente, no envuelto en {documents: [...]}
        setDocuments(Array.isArray(data) ? data : [])
      }
    } catch (error) {
      console.error('Error fetching documents:', error)
    } finally {
      setLoading(false)
    }
  }

  async function deleteDocument(id: string) {
    if (!confirm('¿Eliminar este documento?')) return
    
    try {
      const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setDocuments(documents.filter(d => d.id !== id))
        setMessage({ type: 'success', text: 'Documento eliminado' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error al eliminar' })
    }
  }

  async function onUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage(null)
    setUploading(true)
    
    // Guardar referencia al formulario antes de operaciones async
    const formElement = e.currentTarget
    
    try {
      console.log('🔵 Iniciando upload...')
      
      // Obtener el token de sesión
      const { data: { session } } = await supabase.auth.getSession()
      
      console.log('🔑 Sesión obtenida:', session ? 'Sí' : 'No')
      
      if (!session) {
        console.error('❌ No hay sesión activa')
        setMessage({ type: 'error', text: 'No estás autenticado. Inicia sesión nuevamente.' })
        setUploading(false)
        return
      }

      console.log('📦 Preparando FormData...')
      const form = new FormData(formElement)
      
      console.log('📤 Enviando petición a /api/documents/upload...')
      const res = await fetch('/api/documents/upload', { 
        method: 'POST', 
        body: form,
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      
      console.log('📥 Respuesta recibida:', res.status, res.statusText)
      const data = await res.json()
      console.log('📄 Data:', data)
      
      if (res.ok) {
        setMessage({ type: 'success', text: 'Documento subido. Procesando PDF...' })
        formElement.reset()
        fetchDocuments() // Recargar lista
        
        // Procesar el documento automáticamente
        try {
          console.log('⚙️ Procesando documento ID:', data.document.id)
          const processRes = await fetch('/api/documents/process', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${session.access_token}`
            },
            body: JSON.stringify({ documentId: data.document.id })
          })
          
          console.log('✅ Respuesta de procesamiento:', processRes.status)
          
          if (processRes.ok) {
            setMessage({ type: 'success', text: '✅ Documento procesado exitosamente. ¡Ya puedes preguntar sobre él en el chat!' })
            fetchDocuments() // Actualizar status
          } else {
            const procError = await processRes.json()
            console.error('❌ Error procesando:', procError)
            setMessage({ type: 'error', text: '⚠️ Documento subido pero falló el procesamiento. Intenta de nuevo.' })
          }
        } catch (procError: any) {
          console.error('❌ Excepción en procesamiento:', procError)
          setMessage({ type: 'error', text: '⚠️ Documento subido pero falló el procesamiento.' })
        }
      } else {
        console.error('❌ Error en upload:', data)
        setMessage({ type: 'error', text: data.error || 'Error al subir documento' })
      }
    } catch (error: any) {
      console.error('❌ Excepción capturada:', error)
      setMessage({ type: 'error', text: `Error de conexión: ${error.message}` })
    } finally {
      console.log('🏁 Upload finalizado')
      setUploading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Documentos</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Sube documentos PDF para realizar consultas inteligentes
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <h2 className="text-xl font-semibold mb-4">Subir nuevo documento</h2>
        
        {message && (
          <div className={`mb-4 px-4 py-3 rounded-lg text-sm ${
            message.type === 'success'
              ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400'
              : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
          }`}>
            {message.text}
          </div>
        )}
        
        <form onSubmit={onUpload} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Título</label>
            <input 
              name="title" 
              placeholder="Nombre del documento" 
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Archivo PDF</label>
            <input 
              name="file" 
              type="file" 
              accept="application/pdf" 
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900"
              required
            />
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Máximo 10MB</p>
          </div>
          
          <Button type="submit" disabled={uploading}>
            {uploading ? 'Subiendo...' : 'Subir documento'}
          </Button>
        </form>
      </div>

      {/* Lista de documentos */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <h2 className="text-xl font-semibold mb-4">Mis documentos</h2>
        
        {loading ? (
          <p className="text-slate-500 text-center py-8">Cargando documentos...</p>
        ) : documents.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="w-16 h-16 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No hay documentos aún</p>
            <p className="text-sm text-slate-400">Sube tu primer PDF arriba</p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition"
              >
                <button
                  onClick={() => setViewingDocument(doc)}
                  className="flex items-center gap-3 flex-1 text-left"
                  title="Ver documento"
                >
                  <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400">
                      {doc.title || doc.file_name}
                    </p>
                    <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                      <span>{doc.file_name}</span>
                      <span>•</span>
                      <span>{(doc.file_size / 1024).toFixed(0)} KB</span>
                      <span>•</span>
                      <span>{new Date(doc.created_at).toLocaleDateString('es-ES')}</span>
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    doc.status === 'ready' 
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                  }`}>
                    {doc.status === 'ready' ? '✅ Listo' : '⏳ Procesando'}
                  </span>
                  <button
                    onClick={() => deleteDocument(doc.id)}
                    title="Eliminar documento"
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
