import React from 'react'

export const metadata = {
  title: 'Auth - NotebookLM'
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg">
      <div className="w-full max-w-md p-8 bg-dark-surface rounded-xl border border-dark-border">
        {children}
      </div>
    </div>
  )
}
