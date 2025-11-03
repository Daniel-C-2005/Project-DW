'use client'
import React, { useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  // LOG: Verificar que el componente se carga
  React.useEffect(() => {
    console.log('🚀 LoginPage cargado correctamente')
    console.log('📍 URL de Supabase:', process.env.NEXT_PUBLIC_SUPABASE_URL)
  }, [])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    console.log('🔵 Función onSubmit ejecutada')
    console.log('📧 Email ingresado:', email)
    console.log('🔑 Password length:', password?.length || 0)
    setError(null)
    if (!email || !password) {
      console.log('❌ Campos vacíos')
      setError('Email y contraseña requeridos')
      return
    }
    
    setLoading(true)
    console.log('🔐 Intentando login con:', email)
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ 
        email: email.trim(), 
        password: password 
      })
      
      console.log('Respuesta completa:', JSON.stringify({ data, error }, null, 2))
      
      if (error) {
        console.error('❌ Error de Supabase:', error)
        setError(error.message)
        setLoading(false)
      } else if (data?.session) {
        console.log('✅ Login exitoso! Sesión creada')
        console.log('📧 Email:', data.user?.email)
        console.log('🔑 Session token:', data.session.access_token.substring(0, 20) + '...')
        
        // Redirigir inmediatamente
        console.log('🚀 Redirigiendo a /dashboard/notebooks')
        router.push('/dashboard/notebooks')
        router.refresh()
      } else if (data?.user && !data?.session) {
        console.warn('⚠️ Usuario existe pero no hay sesión')
        setError('Usuario creado pero necesita confirmar su email. Revisa tu bandeja de entrada.')
        setLoading(false)
      } else {
        console.error('❌ Respuesta inesperada')
        setError('No se pudo iniciar sesión. Intenta de nuevo.')
        setLoading(false)
      }
    } catch (err: any) {
      console.error('❌ Error capturado:', err)
      setError(err.message || 'Error al iniciar sesión')
      setLoading(false)
    }
  }

  console.log('🎨 Renderizando formulario de login')

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2 text-dark-text">Iniciar sesión</h1>
        <p className="text-dark-muted text-sm">
          Accede a tu cuenta de NotebookLM
        </p>
      </div>
      
      {error && (
        <div className="bg-red-900/20 border border-red-800 text-red-400 px-4 py-3 rounded-lg text-sm">
          {error}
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
        </div>
      </div>
      
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Entrando...' : 'Entrar'}
      </Button>
      
      <p className="text-center text-sm text-dark-muted">
        ¿No tienes cuenta?{' '}
        <Link href="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
          Regístrate
        </Link>
      </p>
    </form>
  )
}
