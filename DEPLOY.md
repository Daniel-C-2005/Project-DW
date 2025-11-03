# 🚀 Guía de Despliegue - Vercel

Esta guía te ayudará a desplegar tu proyecto Next.js en **Vercel** de manera rápida y sencilla.

## 📋 Pre-requisitos

Antes de comenzar, asegúrate de tener:

- ✅ Una cuenta en [GitHub](https://github.com)
- ✅ Tu proyecto subido a un repositorio de GitHub
- ✅ Una cuenta en [Vercel](https://vercel.com) (puedes registrarte con GitHub)
- ✅ Tus credenciales de Supabase y Google AI listas

## 🔧 Paso 1: Preparar el Repositorio en GitHub

### 1.1 Inicializar Git (si no lo has hecho)

```powershell
cd "c:\Users\danie\Desktop\DW Project"
git init
git add .
git commit -m "Initial commit - Ready for deployment"
```

### 1.2 Crear repositorio en GitHub

1. Ve a [GitHub](https://github.com/new)
2. Crea un nuevo repositorio (ej: `rag-chat-app`)
3. **NO** inicialices con README, .gitignore o licencia (ya los tienes)
4. Copia la URL del repositorio

### 1.3 Subir el código

```powershell
git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
git branch -M main
git push -u origin main
```

## 🌐 Paso 2: Desplegar en Vercel

### 2.1 Conectar con Vercel

1. Ve a [vercel.com](https://vercel.com) e inicia sesión con GitHub
2. Click en **"Add New"** → **"Project"**
3. Selecciona tu repositorio de GitHub
4. Vercel detectará automáticamente que es un proyecto Next.js

### 2.2 Configurar el Proyecto

En la página de configuración:

- **Framework Preset**: Next.js (detectado automáticamente)
- **Root Directory**: `./` (dejar por defecto)
- **Build Command**: `npm run build` (detectado automáticamente)
- **Output Directory**: `.next` (detectado automáticamente)

### 2.3 Configurar Variables de Entorno

Antes de hacer click en **"Deploy"**, agrega las variables de entorno:

Click en **"Environment Variables"** y agrega una por una:

| Variable | Valor | Dónde obtenerla |
|----------|-------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://tu-proyecto.supabase.co` | Dashboard de Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGc...` | Dashboard de Supabase → Settings → API → anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGc...` | Dashboard de Supabase → Settings → API → service_role (⚠️ secreta) |
| `GOOGLE_AI_API_KEY` | `AIzaSy...` | [Google AI Studio](https://makersuite.google.com/app/apikey) |

**⚠️ IMPORTANTE**: Marca `SUPABASE_SERVICE_ROLE_KEY` y `GOOGLE_AI_API_KEY` como secretas (no marcar como "Preview" ni "Development").

### 2.4 Desplegar

1. Click en **"Deploy"**
2. Espera 2-3 minutos mientras Vercel construye y despliega tu app
3. ¡Listo! 🎉 Recibirás una URL como `https://tu-proyecto.vercel.app`

## 🔄 Paso 3: Configurar Despliegues Automáticos

Vercel ya está configurado para desplegar automáticamente:

- **Commits a `main`** → Despliegue a producción
- **Pull Requests** → Preview deployments (opcional)
- **Otras ramas** → Preview deployments (opcional)

## 🖥️ Sobre el Backend (API Routes)

### ¿Dónde está el backend?

Tu backend **está incluido en Next.js** en `src/app/api/`. Al desplegar en Vercel:

- ✅ Cada archivo en `src/app/api/**/route.ts` se convierte en una **Serverless Function**
- ✅ Se despliegan automáticamente junto con el frontend
- ✅ No necesitas un servidor separado

### API Routes que se despliegan:

| Ruta | Función |
|------|---------|
| `/api/chat` | Chat con RAG y streaming |
| `/api/documents` | Upload y procesamiento de PDFs |
| `/api/flashcards` | Generación de flashcards con IA |
| `/api/mindmap` | Generación de mapas mentales |
| `/api/notebooks` | CRUD de notebooks |
| `/api/quizzes` | Generación y gestión de quizzes |
| `/api/webhooks` | Webhooks para N8N |

### Límites de Serverless Functions (Plan Gratuito)

⚠️ **IMPORTANTE**: Vercel tiene límites en el plan gratuito:

| Límite | Plan Gratuito | Plan Pro |
|--------|---------------|----------|
| **Duración máxima** | 10 segundos | 60 segundos |
| **Memoria** | 1024 MB | 3000 MB |
| **Tamaño del payload** | 4.5 MB | 4.5 MB |
| **Invocaciones/mes** | 100,000 | 1,000,000 |

**Configurado en `vercel.json`**: Tus API routes tienen 60 segundos de timeout (requiere plan Pro).

### ⚠️ Consideraciones para APIs pesadas:

Si tus operaciones tardan más de 10 segundos (plan gratuito), considera:

1. **Optimizar el procesamiento**:
   - Procesar PDFs en chunks más pequeños
   - Usar caché para embeddings ya generados
   - Limitar el tamaño de documentos

2. **Usar Vercel Pro** ($20/mes):
   - 60 segundos de timeout
   - Más memoria y recursos

3. **Backend separado** (solo si es necesario):
   - Railway, Render, o DigitalOcean
   - Para procesamiento muy largo (>60s)

### Monitoreo del Backend

1. Ve a tu proyecto en Vercel → **Functions**
2. Verás todas tus API routes y sus métricas:
   - Invocaciones
   - Errores
   - Duración promedio
   - Logs en tiempo real

## 🗄️ Paso 4: Verificar Configuración de Supabase

### 4.1 Actualizar URL permitidas

En tu dashboard de Supabase:

1. Ve a **Authentication** → **URL Configuration**
2. Agrega tu URL de Vercel a:
   - **Site URL**: `https://tu-proyecto.vercel.app`
   - **Redirect URLs**: 
     - `https://tu-proyecto.vercel.app/auth/callback`
     - `https://tu-proyecto.vercel.app/login`
     - `https://tu-proyecto.vercel.app/register`

### 4.2 Verificar Storage (Bucket de documentos)

Asegúrate de que el bucket `documents` esté creado:

1. Ve a **Storage** en Supabase
2. Verifica que existe el bucket `documents`
3. Configuración:
   - **Public**: No (debe ser privado)
   - **File size limit**: 10MB
   - **Allowed MIME types**: `application/pdf`

### 4.3 Verificar extensión pgvector

```sql
-- Ejecuta esto en SQL Editor de Supabase
CREATE EXTENSION IF NOT EXISTS vector;
```

## ✅ Paso 5: Probar el Despliegue

1. Abre tu URL de Vercel: `https://tu-proyecto.vercel.app`
2. Regístrate con un nuevo usuario
3. Prueba subir un documento PDF
4. Prueba el chat con RAG

## 🐛 Solución de Problemas Comunes

### Error: "Invalid API Key"

- Verifica que las variables de entorno estén correctamente configuradas en Vercel
- Asegúrate de que no hay espacios extra en las claves
- Re-despliega: `Project Settings` → `Deployments` → `Redeploy`

### Error: "Database connection failed"

- Verifica la URL de Supabase
- Verifica que las RLS policies estén habilitadas
- Ejecuta el schema completo en Supabase: `sql/EJECUTAR-ESTO-EN-SUPABASE.sql`

### Error: "Failed to upload document"

- Verifica que el bucket `documents` existe en Supabase Storage
- Verifica las RLS policies del bucket
- Verifica el tamaño del archivo (máx 10MB)

### Redeploy después de cambios

```powershell
git add .
git commit -m "Fix: descripción del cambio"
git push
```

Vercel automáticamente re-desplegará tu app.

## 📊 Monitoreo y Logs

### Ver logs en tiempo real

1. Ve a tu proyecto en Vercel
2. Click en la pestaña **"Deployments"**
3. Click en el deployment activo
4. Ve a **"Functions"** para ver logs de API routes

### Analytics

Vercel te ofrece analytics gratis:
- Ve a la pestaña **"Analytics"**
- Monitorea visitas, errores, y performance

## 🔐 Seguridad en Producción

### Checklist de seguridad:

- ✅ `.env.local` está en `.gitignore`
- ✅ Variables sensibles no están en el código
- ✅ RLS habilitado en todas las tablas de Supabase
- ✅ Service Role Key solo se usa en server-side
- ✅ CORS configurado correctamente en Supabase
- ✅ Rate limiting configurado (opcional, pero recomendado)

### Opcional: Configurar dominio personalizado

1. En Vercel → **Settings** → **Domains**
2. Agrega tu dominio (ej: `miapp.com`)
3. Configura los DNS según las instrucciones de Vercel
4. Actualiza las URLs en Supabase Authentication

## 🎯 Siguientes Pasos

- 📈 Configura [Vercel Analytics](https://vercel.com/analytics)
- 🔍 Configura [Error Tracking con Sentry](https://sentry.io)
- 🚀 Optimiza el performance con Next.js Image Optimization
- 📧 Configura emails transaccionales con Supabase Auth
- 🔔 Integra notificaciones con N8N webhooks

## 🆘 Recursos Adicionales

- [Documentación de Vercel](https://vercel.com/docs)
- [Documentación de Next.js Deployment](https://nextjs.org/docs/deployment)
- [Documentación de Supabase](https://supabase.com/docs)
- [Guía de Environment Variables en Vercel](https://vercel.com/docs/concepts/projects/environment-variables)

---

**¿Necesitas ayuda?** Revisa los logs en Vercel o consulta la documentación oficial.

¡Buena suerte con tu despliegue! 🚀
