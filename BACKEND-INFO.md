# 🖥️ Backend con Next.js API Routes

## Arquitectura de tu Proyecto

```
┌─────────────────────────────────────────────────┐
│         FRONTEND (Next.js App Router)           │
│  - React Components                             │
│  - Pages (dashboard, login, etc.)               │
│  - UI Components                                │
└──────────────────┬──────────────────────────────┘
                   │ Llama a →
┌──────────────────▼──────────────────────────────┐
│         BACKEND (Next.js API Routes)            │
│  - /api/chat       → Chat con RAG               │
│  - /api/documents  → Upload PDFs                │
│  - /api/flashcards → Generar flashcards         │
│  - /api/mindmap    → Generar mapas mentales     │
│  - /api/quizzes    → Generar quizzes            │
│  - /api/notebooks  → CRUD notebooks             │
│  - /api/webhooks   → N8N webhooks               │
└──────────────────┬──────────────────────────────┘
                   │ Se conecta a ↓
┌──────────────────▼──────────────────────────────┐
│              BASE DE DATOS                      │
│  - Supabase (PostgreSQL + pgvector)             │
│  - Storage (PDFs)                               │
│  - Auth (usuarios)                              │
└─────────────────────────────────────────────────┘
```

## ¿Qué es una API Route de Next.js?

Las API Routes son **funciones serverless** que se ejecutan en el servidor:

```typescript
// src/app/api/ejemplo/route.ts
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  // Esto se ejecuta en el SERVIDOR, no en el navegador
  return NextResponse.json({ mensaje: 'Hola desde el backend' })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  // Procesar datos...
  return NextResponse.json({ resultado: 'OK' })
}
```

### Ventajas:

✅ **Todo en un proyecto**: Frontend + Backend juntos  
✅ **TypeScript compartido**: Mismos tipos en frontend y backend  
✅ **Deploy automático**: Un solo comando despliega todo  
✅ **Escalabilidad**: Serverless escala automáticamente  
✅ **No necesitas servidor**: No pagas por servidor idle  

### Desventajas:

⚠️ **Límites de tiempo**: 10s (gratis) o 60s (Pro)  
⚠️ **No para WebSockets persistentes**: Usa Pusher o similar  
⚠️ **Cold starts**: Primera ejecución puede ser lenta  

## Tus API Routes Actuales

### 📄 `/api/documents`

**Propósito**: Upload y procesamiento de PDFs

```typescript
POST /api/documents/upload     // Subir PDF a Supabase Storage
POST /api/documents/process    // Extraer texto, crear chunks, embeddings
GET  /api/documents            // Listar documentos de un notebook
GET  /api/documents/[id]       // Ver un documento específico
```

**Procesamiento**:
1. Usuario sube PDF
2. Se guarda en Supabase Storage
3. Se extrae texto con `pdf-parse`
4. Se divide en chunks (1000 chars, overlap 200)
5. Se generan embeddings con Google Gemini
6. Se guardan en Supabase con pgvector

### 💬 `/api/chat`

**Propósito**: Chat con RAG (Retrieval-Augmented Generation)

```typescript
POST /api/chat/notebook        // Chat con streaming
GET  /api/chat/sessions        // Listar sesiones de chat
POST /api/chat/sessions        // Crear nueva sesión
GET  /api/chat/sessions/[id]   // Obtener mensajes de una sesión
```

**Flujo RAG**:
1. Usuario hace una pregunta
2. Se genera embedding de la pregunta
3. Búsqueda semántica en Supabase (similitud coseno)
4. Se obtienen los chunks más relevantes
5. Se construye el prompt con contexto
6. Google Gemini genera respuesta con streaming

### 🎴 `/api/flashcards`

**Propósito**: Generar flashcards con IA desde documentos

```typescript
POST /api/flashcards/generate  // Generar flashcards con IA
GET  /api/flashcards/[id]      // Obtener flashcards de un set
GET  /api/flashcards/sets/[notebookId] // Listar sets
DELETE /api/flashcards/delete/[setId]  // Eliminar un set
```

### 🧠 `/api/mindmap`

**Propósito**: Generar mapas mentales visuales

```typescript
POST /api/mindmap/generate     // Generar mapa mental desde documentos
GET  /api/mindmap/[id]         // Obtener mapa mental guardado
```

### 📝 `/api/quizzes`

**Propósito**: Generar quizzes con IA

```typescript
POST /api/quizzes/generate     // Generar quiz desde documentos
GET  /api/quizzes/[id]         // Obtener quiz guardado
DELETE /api/quizzes/delete/[setId] // Eliminar quiz
```

### 🪝 `/api/webhooks`

**Propósito**: Recibir eventos de N8N

```typescript
POST /api/webhooks/quiz-completed  // Notificar cuando se completa un quiz
```

## Despliegue del Backend

### En Vercel (Recomendado)

Al hacer deploy en Vercel:

1. **Build time**: `npm run build` compila todo
2. **Runtime**: Cada API route se convierte en una Lambda function
3. **Invocación**: Se ejecutan on-demand cuando alguien las llama
4. **Escalado**: Automático según demanda

### Configuración en `vercel.json`

```json
{
  "functions": {
    "src/app/api/**/*.ts": {
      "memory": 1024,        // 1GB RAM por función
      "maxDuration": 60      // 60s timeout (requiere plan Pro)
    }
  }
}
```

## Alternativas si Necesitas Backend Separado

### ¿Cuándo necesitas un backend separado?

- ⏰ Procesamiento que toma más de 60 segundos
- 🔌 WebSockets persistentes
- 📊 Cron jobs complejos
- 🎥 Procesamiento de video/audio pesado
- 🗄️ Base de datos embebida (SQLite, etc.)

### Opciones de Backend Separado:

#### 1. **Railway** (Recomendado)

```powershell
# Crear un backend Express separado
npm init -y
npm install express cors dotenv
# Desplegar en Railway
railway init
railway up
```

**Ventajas**: 
- ✅ $5/mes gratis
- ✅ Despliegue automático desde GitHub
- ✅ Base de datos incluida (Postgres, Redis)

#### 2. **Render**

```yaml
# render.yaml
services:
  - type: web
    name: api-backend
    env: node
    buildCommand: npm install
    startCommand: npm start
```

**Ventajas**:
- ✅ Plan gratuito
- ✅ Auto-sleep después de 15 min sin uso
- ✅ Fácil de configurar

#### 3. **VPS (DigitalOcean, AWS EC2)**

```bash
# Ejemplo con PM2
npm install -g pm2
pm2 start npm --name "backend" -- start
pm2 startup
pm2 save
```

**Ventajas**:
- ✅ Control total
- ✅ Sin límites de tiempo
- ⚠️ Debes gestionar el servidor

## Monitoreo y Debugging

### Ver logs en Vercel

```powershell
# Instalar Vercel CLI
npm install -g vercel

# Ver logs en tiempo real
vercel logs
```

### En el dashboard de Vercel:

1. Ve a tu proyecto
2. Click en **Functions**
3. Selecciona una API route
4. Ve logs, duración, errores

### Agregar logging personalizado:

```typescript
// src/app/api/ejemplo/route.ts
export async function POST(req: NextRequest) {
  console.log('[API] Iniciando proceso...') // Aparece en Vercel logs
  
  try {
    // Tu código...
    console.log('[API] Proceso exitoso')
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[API ERROR]', error) // Aparece en Vercel logs
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}
```

## Performance Tips

### 1. Optimizar Procesamiento de PDFs

```typescript
// Procesar en chunks más pequeños
const CHUNK_SIZE = 500 // En vez de 1000
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB en vez de 10MB
```

### 2. Cachear Embeddings

```typescript
// Guardar embeddings en Supabase y reutilizar
const cached = await supabase
  .from('embeddings_cache')
  .select('*')
  .eq('text_hash', hash(text))
  .single()

if (cached) return cached.embedding
```

### 3. Rate Limiting

```typescript
// Usar Upstash Rate Limit
import { Ratelimit } from '@upstash/ratelimit'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'),
})
```

### 4. Streaming para Respuestas Largas

```typescript
// Ya implementado en /api/chat
const stream = new ReadableStream({
  async start(controller) {
    // Enviar datos en chunks
    controller.enqueue(encoder.encode(chunk))
    controller.close()
  }
})

return new Response(stream)
```

## Seguridad

### ✅ Cosas que ya tienes:

- Middleware de autenticación
- RLS en Supabase
- Variables de entorno seguras
- Service role key solo en servidor

### 🔐 Mejoras sugeridas:

```typescript
// 1. Validar inputs con Zod
import { z } from 'zod'

const schema = z.object({
  message: z.string().min(1).max(1000),
  notebookId: z.string().uuid()
})

// 2. CORS restrictivo
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://tu-dominio.vercel.app',
  'Access-Control-Allow-Methods': 'POST, GET',
}

// 3. Rate limiting por usuario
// 4. Sanitizar inputs
// 5. Logging de errores con Sentry
```

## Resumen

🎯 **Tu backend actual es perfecto para Vercel**:
- ✅ API Routes son serverless
- ✅ Se despliegan automáticamente
- ✅ No necesitas configuración extra

⚡ **Solo considera backend separado si**:
- Procesamiento > 60 segundos
- WebSockets persistentes
- Cron jobs complejos

🚀 **Para desplegar**: Sigue `DEPLOY.md` y listo!
