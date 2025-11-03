'use client'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'

interface PDFViewerProps {
  documentId: string
  fileName: string
  onClose: () => void
}

export default function PDFViewer({ documentId, fileName, onClose }: PDFViewerProps) {
  const [pdfUrl, setPdfUrl] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    async function loadPDF() {
      try {
        // Obtener la URL pública del archivo
        const res = await fetch(`/api/documents/${documentId}/view`)
        if (res.ok) {
          const data = await res.json()
          setPdfUrl(data.url)
        } else {
          setError('Error al cargar el documento')
        }
      } catch (err) {
        setError('Error al cargar el documento')
      } finally {
        setLoading(false)
      }
    }

    loadPDF()
  }, [documentId])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full h-full max-w-6xl max-h-[90vh] bg-dark-surface border border-dark-border rounded-lg shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-dark-border">
          <h3 className="text-lg font-semibold text-dark-text truncate pr-4">
            {fileName}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-dark-hover rounded-lg transition-colors"
            title="Cerrar"
          >
            <X className="w-5 h-5 text-dark-muted" />
          </button>
        </div>

        {/* PDF Viewer */}
        <div className="flex-1 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
                <p className="text-dark-muted">Cargando documento...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-red-400 mb-2">{error}</p>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-dark-hover hover:bg-dark-border rounded-lg transition-colors text-dark-text"
                >
                  Cerrar
                </button>
              </div>
            </div>
          ) : (
            <iframe
              src={pdfUrl}
              className="w-full h-full border-0"
              title={fileName}
            />
          )}
        </div>
      </div>
    </div>
  )
}
