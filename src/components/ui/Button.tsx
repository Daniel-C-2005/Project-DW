'use client'
import React from 'react'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement>

export function Button({ className = '', children, ...props }: Props) {
  return (
    <button
      className={`px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
