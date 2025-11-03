import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Rutas públicas
  const publicPaths = ['/', '/login', '/register']
  if (publicPaths.includes(pathname)) {
    return NextResponse.next()
  }
  
  // Verificar auth token (Supabase puede usar varios formatos de cookies)
  const allCookies = request.cookies.getAll()
  const hasAuthCookie = allCookies.some(cookie => 
    cookie.name.includes('auth-token') || 
    cookie.name.includes('access-token') ||
    cookie.name.includes('sb-')
  )
  
  console.log('🍪 Cookies encontradas:', allCookies.map(c => c.name))
  console.log('🔐 Auth cookie presente:', hasAuthCookie)
  
  if (!hasAuthCookie && pathname.startsWith('/dashboard')) {
    console.log('❌ Redirigiendo a /login - no hay auth cookie')
    return NextResponse.redirect(new URL('/login', request.url))
  }
  
  console.log('✅ Permitiendo acceso a:', pathname)
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
}
