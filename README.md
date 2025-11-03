# 🤖 RAG Chat — Next.js + Supabase + Google Gemini

Proyecto completo de chat con RAG (Retrieval-Augmented Generation) usando Next.js 14 (App Router), TypeScript, Supabase (Postgres + pgvector), y Google Gemini para embeddings y chat.

## ✨ Funcionalidades

- 🔐 **Autenticación**: Login/Register con email y contraseña
- 📄 **Gestión de documentos**: Upload de PDFs, extracción de texto, chunking automático
- 🧠 **Embeddings**: Generación con Google Gemini y almacenamiento en Supabase (pgvector)
- 💬 **Chat inteligente**: Búsqueda semántica y respuestas contextualizadas en streaming
- 🎨 **UI moderna**: Tailwind CSS con tema oscuro y componentes reutilizables
- 🔒 **Seguridad**: Row Level Security (RLS) en Supabase y middleware de protección de rutas

## 🚀 Instalación rápida

### 1. Instalar dependencias

```powershell
cd "c:\Users\danie\Desktop\DW Project"
npm install
```

### 2. Configurar variables de entorno

Copia el archivo de ejemplo y completa con tus credenciales:

```powershell
cp .env.local.example .env.local
```

Edita `.env.local` con tus claves:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui
GOOGLE_AI_API_KEY=tu_google_api_key_aqui
```

### 3. Configurar Supabase

1. **Habilitar extensión pgvector** en tu proyecto Supabase (SQL Editor):
   ```sql
   create extension if not exists vector;
   ```

2. **Ejecutar el schema SQL**: Copia y ejecuta el contenido de `sql/schema.sql` en el SQL Editor de Supabase para crear todas las tablas, índices y funciones necesarias.

3. **Crear bucket de Storage**:
   - Ve a Storage en tu dashboard de Supabase
   - Crea un nuevo bucket llamado `documents`
   - Configúralo como privado

4. **Configurar RLS policies**: Ejecuta las políticas de seguridad del schema para proteger los datos por usuario.

### 4. Ejecutar el proyecto

```powershell
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📁 Estructura del proyecto

```
proyecto/
├── src/
│   ├── app/
│   │   ├── login/              # Página de inicio de sesión
│   │   ├── register/           # Página de registro
│   │   ├── dashboard/
│   │   │   ├── chat/          # Página de chat con RAG
│   │   │   └── documents/     # Gestión de documentos
│   │   ├── api/
│   │   │   ├── chat/          # API de chat con streaming
│   │   │   └── documents/     # Upload y procesamiento de PDFs
│   │   ├── layout.tsx         # Layout raíz
│   │   └── page.tsx           # Página de inicio
│   ├── components/
│   │   ├── ui/                # Componentes reutilizables
│   │   └── Sidebar.tsx        # Navegación del dashboard
│   ├── lib/
│   │   ├── supabase/          # Clientes de Supabase
│   │   ├── gemini.ts          # Wrapper de Google Gemini
│   │   └── types/             # Tipos TypeScript
│   └── middleware.ts          # Protección de rutas
├── sql/
│   └── schema.sql             # Schema completo de Supabase
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## 🔧 Configuración de Google Gemini

Para usar Google Gemini AI, necesitas:

1. Obtener una API key en [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Configurar los endpoints en tu `.env.local`:

```env
GOOGLE_AI_API_KEY=tu_api_key
GOOGLE_AI_EMBED_ENDPOINT=https://generativelanguage.googleapis.com/v1beta/models/embedding-001:embedContent
GOOGLE_AI_CHAT_ENDPOINT=https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent
```

> **Nota**: Los endpoints pueden variar según la versión de la API. Verifica la [documentación oficial](https://ai.google.dev/docs).

## 🎯 Flujo de uso

1. **Registro/Login**: Crea una cuenta o inicia sesión
2. **Subir documentos**: Ve a "Documentos" y sube un PDF (máx 10MB)
3. **Procesamiento automático**: El sistema extrae texto, genera chunks y crea embeddings
4. **Chat**: Ve a "Chat" y haz preguntas sobre tus documentos
5. **Respuestas contextualizadas**: El sistema busca chunks relevantes y genera respuestas usando el contexto

## 🛠️ Tecnologías utilizadas

- **Next.js 14** (App Router)
- **TypeScript** (modo estricto)
- **Supabase** (PostgreSQL + pgvector + Auth + Storage)
- **Google Gemini AI** (embeddings y chat)
- **Tailwind CSS** (estilos)
- **pdf-parse** (extracción de texto)

## 📝 Notas importantes

- **Límite de archivos**: Los PDFs están limitados a 10MB
- **Chunking**: El texto se divide en fragmentos de 1000 caracteres con overlap de 200
- **Embeddings**: Se generan vectores de 768 dimensiones con Google Gemini
- **Búsqueda semántica**: Usa similitud coseno con threshold de 0.6
- **Streaming**: Las respuestas del chat se transmiten en tiempo real

## 🔐 Seguridad

- Row Level Security (RLS) habilitado en todas las tablas
- Políticas de acceso por usuario
- Middleware de protección de rutas
- Service role key solo en servidor
- Validación de inputs en frontend y backend

## 🚧 Próximos pasos sugeridos

- [ ] Añadir tests unitarios y e2e
- [ ] Implementar manejo de múltiples conversaciones
- [ ] Añadir lista de documentos subidos con opción de eliminar
- [ ] Mejorar UI con animaciones y transiciones
- [ ] Implementar reintentos automáticos para embeddings
- [ ] Añadir soporte para más formatos de documento
- [ ] Implementar paginación en búsqueda semántica

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.
