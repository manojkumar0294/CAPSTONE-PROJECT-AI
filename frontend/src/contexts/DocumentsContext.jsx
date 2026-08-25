import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { documentsAPI } from '../services/api'
import { DEMO_DOCUMENTS } from '../services/mockData'
import toast from 'react-hot-toast'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'
const STORAGE_KEY = 'documind_documents_v1'

const DocumentsContext = createContext(null)

export function DocumentsProvider({ children }) {
  const [documents, setDocuments] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        return JSON.parse(saved)
      }
    } catch (e) {
      console.error('Failed to read documents from localStorage', e)
    }
    return isDemoMode ? DEMO_DOCUMENTS : []
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Save to localStorage whenever documents change
  const saveDocuments = useCallback((newDocs) => {
    setDocuments(newDocs)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newDocs))
    } catch (e) {
      console.error('Failed to save documents to localStorage', e)
    }
  }, [])

  // Fetch from backend in live mode
  const fetchDocuments = useCallback(async () => {
    if (isDemoMode) {
      // If we already have stored demo docs (or user added/deleted some), keep them
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) {
        saveDocuments(DEMO_DOCUMENTS)
      }
      return
    }

    setLoading(true)
    setError(null)
    try {
      const res = await documentsAPI.list()
      const serverDocs = res.data.documents || []
      saveDocuments(serverDocs)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to load documents')
    } finally {
      setLoading(false)
    }
  }, [saveDocuments])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  // Add document
  const addDocument = useCallback((newDoc) => {
    setDocuments((prev) => {
      const updated = [newDoc, ...prev.filter((d) => d.id !== newDoc.id)]
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      } catch (e) {
        console.error(e)
      }
      return updated
    })
  }, [])

  // Delete document
  const deleteDocument = useCallback(async (docId) => {
    try {
      if (!isDemoMode) {
        await documentsAPI.delete(docId)
      }
    } catch (err) {
      console.error('Backend delete failed, removing locally', err)
    }

    setDocuments((prev) => {
      const updated = prev.filter((d) => d.id !== docId && String(d.id) !== String(docId))
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      } catch (e) {
        console.error(e)
      }
      return updated
    })
  }, [])

  // Get single document
  const getDocument = useCallback((docId) => {
    return documents.find((d) => d.id === docId || String(d.id) === String(docId))
  }, [documents])

  return (
    <DocumentsContext.Provider
      value={{
        documents,
        loading,
        error,
        refetch: fetchDocuments,
        addDocument,
        deleteDocument,
        getDocument,
        setDocuments: saveDocuments,
      }}
    >
      {children}
    </DocumentsContext.Provider>
  )
}

export function useDocuments() {
  const context = useContext(DocumentsContext)
  if (!context) {
    throw new Error('useDocuments must be used within a DocumentsProvider')
  }
  return context
}
