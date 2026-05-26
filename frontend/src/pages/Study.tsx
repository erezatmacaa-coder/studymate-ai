import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { documentApi, FlashCard, Quiz } from '../services/api'

export default function Study() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [summary, setSummary] = useState<string | null>(null)
  const [flashcards, setFlashcards] = useState<FlashCard[]>([])
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [loadingSummary, setLoadingSummary] = useState(false)
  const [loadingCards, setLoadingCards] = useState(false)
  const [loadingQuiz, setLoadingQuiz] = useState(false)
  const [flipIndex, setFlipIndex] = useState<number | null>(null)
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({})
  const [showQuizResults, setShowQuizResults] = useState(false)
  const [activeTab, setActiveTab] = useState<'summary' | 'flashcards' | 'quiz'>('summary')

  useEffect(() => {
    documentApi.study(Number(id)).then(data => {
      setSummary(data.summary)
      setFlashcards(data.flashcards)
      if (data.quizzes.length > 0) setQuiz(data.quizzes[0])
    }).catch(() => navigate('/'))
  }, [id, navigate])

  const generateSummary = async () => {
    setLoadingSummary(true)
    const data = await documentApi.summarize(Number(id))
    setSummary(data.summary)
    setLoadingSummary(false)
  }

  const generateFlashcards = async () => {
    setLoadingCards(true)
    const data = await documentApi.flashcards(Number(id))
    setFlashcards(data)
    setLoadingCards(false)
  }

  const generateQuiz = async () => {
    setLoadingQuiz(true)
    const data = await documentApi.quiz(Number(id))
    setQuiz(data)
    setLoadingQuiz(false)
  }

  const handleQuizAnswer = (questionIdx: number, optionIdx: number) => {
    if (showQuizResults) return
    setQuizAnswers(prev => ({ ...prev, [questionIdx]: optionIdx }))
  }

  const submitQuiz = () => {
    setShowQuizResults(true)
  }

  const tabs = [
    { key: 'summary', label: 'Özet', icon: '📝' },
    { key: 'flashcards', label: 'Flash Card', icon: '🃏' },
    { key: 'quiz', label: 'Quiz', icon: '❓' },
  ] as const

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition">&larr; Geri</button>
        <h1 className="text-xl font-bold">Çalışma Odası</h1>
      </div>

      <div className="flex gap-2 mb-8">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${activeTab === tab.key ? 'bg-primary text-white' : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'}`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'summary' && (
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
          {summary ? (
            <div className="prose prose-invert max-w-none whitespace-pre-wrap text-gray-300 leading-relaxed">{summary}</div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">Henüz özet oluşturulmamış</p>
              <button onClick={generateSummary} disabled={loadingSummary}
                className="px-6 py-2.5 bg-primary hover:bg-primary-600 disabled:opacity-50 rounded-xl font-medium transition">
                {loadingSummary ? 'Oluşturuluyor...' : 'AI ile Özet Oluştur'}
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'flashcards' && (
        <div>
          {flashcards.length > 0 ? (
            <div className="grid gap-4">
              {flashcards.map((card, i) => (
                <div key={card.id} onClick={() => setFlipIndex(flipIndex === i ? null : i)}
                  className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 cursor-pointer hover:border-primary/30 transition min-h-[120px] flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-xs text-gray-500 mb-2">{flipIndex === i ? 'CEVAP' : 'SORU'}</p>
                    <p className="text-lg font-medium">{flipIndex === i ? card.back : card.front}</p>
                    <p className="text-xs text-gray-600 mt-3">Karta tıkla {flipIndex === i ? 'kapat' : 'çevir'}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-900/50 border border-gray-800 rounded-2xl">
              <p className="text-gray-500 mb-4">Henüz flash card yok</p>
              <button onClick={generateFlashcards} disabled={loadingCards}
                className="px-6 py-2.5 bg-primary hover:bg-primary-600 disabled:opacity-50 rounded-xl font-medium transition">
                {loadingCards ? 'Oluşturuluyor...' : 'AI ile Flash Card Oluştur'}
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'quiz' && (
        <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
          {quiz ? (
            <div>
              <h3 className="text-xl font-semibold mb-6">{quiz.title}</h3>
              {quiz.questions.map((q, qi) => {
                const selected = quizAnswers[qi]
                const isCorrect = showQuizResults && selected === q.correct_answer
                const isWrong = showQuizResults && selected !== undefined && selected !== q.correct_answer
                return (
                  <div key={q.id} className="mb-6 p-4 bg-gray-800/30 rounded-xl">
                    <p className="font-medium mb-3">{qi + 1}. {q.question}</p>
                    <div className="grid gap-2">
                      {q.options.map((opt, oi) => {
                        let cls = "bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-2.5 text-left transition cursor-pointer hover:border-gray-500"
                        if (showQuizResults && oi === q.correct_answer) cls += " border-green-500 bg-green-500/10"
                        else if (isWrong && oi === selected) cls += " border-red-500 bg-red-500/10"
                        else if (selected === oi) cls += " border-primary bg-primary/10"
                        return (
                          <button key={oi} onClick={() => handleQuizAnswer(qi, oi)} disabled={showQuizResults} className={cls}>
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                    {showQuizResults && (
                      <p className={`text-sm mt-2 ${isCorrect ? 'text-green-400' : isWrong ? 'text-red-400' : 'text-gray-500'}`}>
                        {isCorrect ? 'Doğru!' : isWrong ? 'Yanlış' : 'Boş'}
                      </p>
                    )}
                  </div>
                )
              })}
              {!showQuizResults ? (
                <button onClick={submitQuiz} className="w-full py-3 bg-primary hover:bg-primary-600 rounded-xl font-semibold transition">
                  Cevapları Kontrol Et
                </button>
              ) : (
                <div className="text-center">
                  <p className="text-lg font-semibold text-primary mb-4">
                    {quiz.questions.reduce((acc, q, i) => acc + (quizAnswers[i] === q.correct_answer ? 1 : 0), 0)} / {quiz.questions.length} Doğru
                  </p>
                  <button onClick={() => { setQuizAnswers({}); setShowQuizResults(false) }} className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl transition">
                    Tekrar Dene
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">Henüz quiz oluşturulmamış</p>
              <button onClick={generateQuiz} disabled={loadingQuiz}
                className="px-6 py-2.5 bg-primary hover:bg-primary-600 disabled:opacity-50 rounded-xl font-medium transition">
                {loadingQuiz ? 'Oluşturuluyor...' : 'AI ile Quiz Oluştur'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
