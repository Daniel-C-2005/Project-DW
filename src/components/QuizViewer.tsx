'use client'

import { useState } from 'react'
import { CheckCircle2, XCircle, ChevronRight } from 'lucide-react'

interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correct_answer: number
  explanation?: string
}

interface QuizViewerProps {
  questions: QuizQuestion[]
  onComplete?: (score: number) => void
}

export default function QuizViewer({ questions, onComplete }: QuizViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [correctAnswers, setCorrectAnswers] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])

  if (questions.length === 0) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <p className="text-dark-muted">No hay preguntas disponibles</p>
      </div>
    )
  }

  const currentQuestion = questions[currentIndex]
  const isLastQuestion = currentIndex === questions.length - 1
  const isCorrect = selectedAnswer === currentQuestion.correct_answer

  const handleAnswerSelect = (optionIndex: number) => {
    if (showResult) return
    setSelectedAnswer(optionIndex)
  }

  const handleSubmit = () => {
    if (selectedAnswer === null) return
    
    setShowResult(true)
    const correct = selectedAnswer === currentQuestion.correct_answer
    setAnswers([...answers, correct])
    
    if (correct) {
      setCorrectAnswers(correctAnswers + 1)
    }
  }

  const handleNext = () => {
    if (isLastQuestion) {
      // Quiz completado
      if (onComplete) {
        onComplete(Math.round(((correctAnswers + (isCorrect ? 1 : 0)) / questions.length) * 100))
      }
    } else {
      setCurrentIndex(currentIndex + 1)
      setSelectedAnswer(null)
      setShowResult(false)
    }
  }

  const getOptionClass = (optionIndex: number) => {
    const baseClass = "w-full text-left p-4 rounded-lg border-2 transition-all duration-200"
    
    if (!showResult) {
      if (selectedAnswer === optionIndex) {
        return `${baseClass} border-primary-500 bg-primary-600/10`
      }
      return `${baseClass} border-dark-border bg-dark-bg hover:border-dark-hover cursor-pointer`
    }
    
    // Mostrar resultado
    if (optionIndex === currentQuestion.correct_answer) {
      return `${baseClass} border-green-500 bg-green-600/20 text-dark-text`
    }
    
    if (selectedAnswer === optionIndex && selectedAnswer !== currentQuestion.correct_answer) {
      return `${baseClass} border-red-500 bg-red-600/20 text-dark-text`
    }
    
    return `${baseClass} border-dark-border bg-dark-bg/50 text-dark-muted`
  }

  const getOptionIcon = (optionIndex: number) => {
    if (!showResult) return null
    
    if (optionIndex === currentQuestion.correct_answer) {
      return <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
    }
    
    if (selectedAnswer === optionIndex && selectedAnswer !== currentQuestion.correct_answer) {
      return <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
    }
    
    return null
  }

  return (
    <div className="h-full flex flex-col p-6">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm text-dark-muted mb-2">
          <span>Pregunta {currentIndex + 1} de {questions.length}</span>
          <span>{correctAnswers} correctas</span>
        </div>
        <div className="w-full bg-dark-bg rounded-full h-2">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 flex flex-col">
        <div className="bg-gradient-to-br from-primary-600/10 to-primary-800/10 border border-primary-500/30 rounded-xl p-6 mb-6">
          <h3 className="text-xl font-semibold text-dark-text leading-relaxed">
            {currentQuestion.question}
          </h3>
        </div>

        {/* Options */}
        <div className="space-y-3 mb-6">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(index)}
              disabled={showResult}
              className={getOptionClass(index)}
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-dark-hover text-dark-text font-semibold flex-shrink-0">
                  {String.fromCharCode(65 + index)}
                </div>
                <span className="flex-1 text-dark-text">{option}</span>
                {getOptionIcon(index)}
              </div>
            </button>
          ))}
        </div>

        {/* Explanation */}
        {showResult && currentQuestion.explanation && (
          <div className={`p-4 rounded-lg border mb-4 ${
            isCorrect 
              ? 'bg-green-600/10 border-green-500/30' 
              : 'bg-blue-600/10 border-blue-500/30'
          }`}>
            <p className="text-sm font-medium text-dark-text mb-1">
              {isCorrect ? '✅ ¡Correcto!' : '💡 Explicación:'}
            </p>
            <p className="text-sm text-dark-muted">{currentQuestion.explanation}</p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        {!showResult ? (
          <button
            onClick={handleSubmit}
            disabled={selectedAnswer === null}
            className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Verificar Respuesta
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            {isLastQuestion ? 'Ver Resultados' : 'Siguiente Pregunta'}
            {!isLastQuestion && <ChevronRight className="w-5 h-5" />}
          </button>
        )}
      </div>
    </div>
  )
}
