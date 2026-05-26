import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { documentApi, Document } from '../services/api'

export default function Dashboard() {
  const [docs, setDocs] = useState<Document[]>([])
  const [uploading, setUploading] = useState(false)
  const [user, setUser] = useState<{ name: string } | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const u = localStorage.getItem('user')
    if (u) setUser(JSON.parse(u))
    documentApi.list().then(setDocs).catch(() => {})
  }, [])

  const onDrop = useCallback(async (accepted: File[]) => {
    const file = accepted[0]
    if (!file) return
    setUploading(true)
    try {
      await documentApi.upload(file)
      const updated = await documentApi.list()
      setDocs(updated)
    } catch (e) {
      alert('Yükleme başarısız')
    }
    setUploading(false)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'application/pdf': ['.pdf'] }, maxFiles: 1 })

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">StudyMate AI</h1>
          <p className="text-gray-400 text-sm">Hoş geldin, {user?.name}</p>
        </div>
        <button onClick={logout} className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm transition">Çıkış</button>
      </header>

      <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition ${isDragActive ? 'border-primary bg-primary/5' : 'border-gray-700 hover:border-gray-500'}`}>
        <input {...getInputProps()} />
        <div className="text-4xl mb-3">{uploading ? '⏳' : '📄'}</div>
        {uploading ? (
          <p className="text-primary">Yükleniyor...</p>
        ) : isDragActive ? (
          <p className="text-primary">PDF'i buraya bırak</p>
        ) : (
          <div>
            <p className="text-lg font-medium">PDF dosyası yüklemek için tıkla veya sürükle</p>
            <p className="text-gray-500 text-sm mt-1">AI ile özet, flash card ve quiz oluştur</p>
          </div>
        )}
      </div>

      <h2 className="text-xl font-semibold mt-10 mb-4">Belgelerin</h2>
      {docs.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Henüz belge yüklenmedi</p>
      ) : (
        <div className="grid gap-4">
          {docs.map((doc) => (
            <div key={doc.id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-5 flex justify-between items-center hover:border-gray-700 transition">
              <div>
                <h3 className="font-medium">{doc.title}</h3>
                <p className="text-gray-500 text-sm">{new Date(doc.created_at).toLocaleDateString('tr-TR')}</p>
              </div>
              <button onClick={() => navigate(`/study/${doc.id}`)} className="px-4 py-2 bg-primary hover:bg-primary-600 rounded-lg text-sm font-medium transition">Çalış</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
