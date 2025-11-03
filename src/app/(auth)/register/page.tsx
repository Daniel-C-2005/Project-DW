'use client'
import React, { useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    if (!email || !password) return setError('Email y contraseña requeridos')
    if (password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres')
    
    setLoading(true)
    try {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setError(error.message)
      } else {
        setSuccess(true)
        setTimeout(() => router.push('/login'), 2000)
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2 text-dark-text">Crear cuenta</h1>
        <p className="text-dark-muted text-sm">
          Regístrate en NotebookLM
        </p>
      </div>
      
      {error && (
        <div className="bg-red-900/20 border border-red-800 text-red-400 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-900/20 border border-green-800 text-green-400 px-4 py-3 rounded-lg text-sm">
          ¡Cuenta creada! Revisa tu email para confirmar. Redirigiendo...
        </div>
      )}
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2 text-dark-text">Email</label>
          <Input 
            type="email"
            placeholder="tu@email.com" 
            value={email} 
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} 
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2 text-dark-text">Contraseña</label>
          <Input 
            type="password"
            placeholder="••••••••" 
            value={password} 
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} 
          />
          <p className="text-xs text-dark-muted mt-1">Mínimo 6 caracteres</p>
        </div>
      </div>
      
      <Button type="submit" disabled={loading || success} className="w-full">
        {loading ? 'Creando cuenta...' : 'Registrar'}
      </Button>
      
      <p className="text-center text-sm text-dark-muted">
        ¿Ya tienes cuenta?{' '}
        <Link href="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
          Inicia sesión
        </Link>
      </p>
    </form>
  )
}
