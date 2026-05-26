import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  },
)

export interface User {
  id: number
  email: string
  name: string
}

export interface Document {
  id: number
  title: string
  summary: string | null
  created_at: string
}

export interface FlashCard {
  id: number
  front: string
  back: string
}

export interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correct_answer: number
}

export interface Quiz {
  id: number
  title: string
  questions: QuizQuestion[]
}

export interface StudyMaterial {
  document_id: number
  summary: string | null
  flashcards: FlashCard[]
  quizzes: Quiz[]
}

export const authApi = {
  register: (data: { email: string; password: string; name: string }) => api.post('/auth/register', data).then(r => r.data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data).then(r => r.data),
  me: () => api.get('/auth/me').then(r => r.data),
}

export const documentApi = {
  upload: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post('/documents/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
  },
  list: () => api.get<Document[]>('/documents/').then(r => r.data),
  summarize: (id: number) => api.post(`/documents/${id}/summarize`).then(r => r.data),
  flashcards: (id: number) => api.post<FlashCard[]>(`/documents/${id}/flashcards`).then(r => r.data),
  quiz: (id: number) => api.post<Quiz>(`/documents/${id}/quiz`).then(r => r.data),
  study: (id: number) => api.get<StudyMaterial>(`/documents/${id}/study`).then(r => r.data),
}
