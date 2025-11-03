'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'

interface Flashcard {
  id: string
  front: string
  back: string
}

interface FlashcardViewerProps {
  flashcards: Flashcard[]
  onMarkDifficulty?: (flashcardId: string, difficulty: 'easy' | 'medium' | 'hard') => void
}

export default function FlashcardViewer({ flashcards, onMarkDifficulty }: FlashcardViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [flipDirection, setFlipDirection] = useState<'left' | 'right'>('right')

  if (flashcards.length === 0) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <p className="text-dark-muted">No hay flashcards disponibles</p>
      </div>
    )
  }

  const currentCard = flashcards[currentIndex]

  const handleFlip = () => {
    setIsFlipped(!isFlipped)
  }

  const handleNext = () => {
    if (currentIndex < flashcards.length - 1) {
      setFlipDirection('left')
      setIsFlipped(false)
      setTimeout(() => {
        setCurrentIndex(currentIndex + 1)
      }, 150)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setFlipDirection('right')
      setIsFlipped(false)
      setTimeout(() => {
        setCurrentIndex(currentIndex - 1)
      }, 150)
    }
  }

  const handleDifficulty = (difficulty: 'easy' | 'medium' | 'hard') => {
    if (onMarkDifficulty) {
      onMarkDifficulty(currentCard.id, difficulty)
    }
    // Auto-avanzar a la siguiente tarjeta
    if (currentIndex < flashcards.length - 1) {
      handleNext()
    }
  }

  const resetCard = () => {
    setIsFlipped(false)
  }

  return (
    <div className="h-full flex flex-col p-6">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm text-dark-muted mb-2">
          <span>Progreso</span>
          <span>{currentIndex + 1} / {flashcards.length}</span>
        </div>
        <div className="w-full bg-dark-bg rounded-full h-2">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Card container */}
      <div className="flex-1 flex items-center justify-center mb-6">
        <div className="relative w-full max-w-2xl h-96">
          <div 
            className={`absolute inset-0 transition-all duration-500 cursor-pointer ${
              flipDirection === 'left' ? 'animate-slide-out-left' : 'animate-slide-out-right'
            }`}
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
            onClick={handleFlip}
          >
            {/* Front of card */}
            <div 
              className="absolute inset-0 bg-gradient-to-br from-primary-600/20 to-primary-800/20 border-2 border-primary-500/30 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-xl"
              style={{
                backfaceVisibility: 'hidden',
              }}
            >
              <p className="text-xs uppercase tracking-wider text-primary-400 mb-4 font-semibold">
                PREGUNTA
              </p>
              <p className="text-2xl text-dark-text font-medium leading-relaxed">
                {currentCard.front}
              </p>
              <p className="text-sm text-dark-muted mt-8 opacity-60">
                Click para ver la respuesta
              </p>
            </div>

            {/* Back of card */}
            <div 
              className="absolute inset-0 bg-gradient-to-br from-green-600/20 to-green-800/20 border-2 border-green-500/30 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-xl"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <p className="text-xs uppercase tracking-wider text-green-400 mb-4 font-semibold">
                RESPUESTA
              </p>
              <p className="text-xl text-dark-text leading-relaxed">
                {currentCard.back}
              </p>
              <p className="text-sm text-dark-muted mt-8 opacity-60">
                Click para voltear
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        {/* Difficulty buttons (shown when flipped) */}
        {isFlipped && onMarkDifficulty && (
          <div className="flex gap-3 justify-center mb-4">
            <button
              onClick={() => handleDifficulty('hard')}
              className="px-6 py-3 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 rounded-lg transition-all font-medium"
            >
              😓 Difícil
            </button>
            <button
              onClick={() => handleDifficulty('medium')}
              className="px-6 py-3 bg-yellow-600/20 hover:bg-yellow-600/30 border border-yellow-500/30 text-yellow-400 rounded-lg transition-all font-medium"
            >
              🤔 Medio
            </button>
            <button
              onClick={() => handleDifficulty('easy')}
              className="px-6 py-3 bg-green-600/20 hover:bg-green-600/30 border border-green-500/30 text-green-400 rounded-lg transition-all font-medium"
            >
              😊 Fácil
            </button>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="flex items-center gap-2 px-4 py-2 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
            Anterior
          </button>

          <button
            onClick={resetCard}
            className="p-2 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors"
            title="Resetear tarjeta"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={handleNext}
            disabled={currentIndex === flashcards.length - 1}
            className="flex items-center gap-2 px-4 py-2 bg-dark-hover hover:bg-dark-border text-dark-text rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Siguiente
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
