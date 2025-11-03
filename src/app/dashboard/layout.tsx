import React from 'react'
import Sidebar from '@/components/Sidebar'

export const metadata = { title: 'Dashboard - NotebookLM' }

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-dark-bg">
      <Sidebar />
      <main className="flex-1 p-6 bg-dark-bg">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  )
}
