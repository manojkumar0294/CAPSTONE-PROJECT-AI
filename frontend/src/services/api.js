import axios from 'axios'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 60000,
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth ──────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  me: () => api.get('/api/auth/me'),
}

// ─── Documents ─────────────────────────────────────────────────────────────
export const documentsAPI = {
  upload: (formData, onProgress) =>
    api.post('/api/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total))
        }
      },
    }),
  list: () => api.get('/api/documents'),
  get: (id) => api.get(`/api/documents/${id}`),
  delete: (id) => api.delete(`/api/documents/${id}`),
}

// ─── Chat ──────────────────────────────────────────────────────────────────
export const chatAPI = {
  ask: (data) => api.post('/api/chat', data),
  history: (documentId) => api.get(`/api/chat/history/${documentId}`),
  allHistory: () => api.get('/api/chat/history'),
}

// ─── Summary ───────────────────────────────────────────────────────────────
export const summaryAPI = {
  generate: (data) => api.post('/api/summarize', data),
}

// ─── Quiz ──────────────────────────────────────────────────────────────────
export const quizAPI = {
  generate: (data) => api.post('/api/quiz/generate', data),
}

export { isDemoMode }
