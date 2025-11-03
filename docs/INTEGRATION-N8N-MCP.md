# 🔌 Integración de n8n y MCP - Proyecto NotebookLM

## 📋 Resumen del Proyecto Actual

### ✅ Lo que ya funciona:
- **Notebooks**: Crear, listar, eliminar
- **Documentos**: Subir PDFs, procesamiento con embeddings
- **Chat con RAG**: Búsqueda semántica en documentos del notebook
- **Visor PDF**: Modal para ver documentos
- **Autenticación**: Login/registro con Supabase

---

## 🎯 Integración n8n (Workflow Automation)

### **Dónde lo usaremos:**

#### 1. **Automatización de Procesamiento de Documentos**
**Implementación sugerida:**
```
Usuario sube PDF → Webhook n8n → Proceso en background → Notificación
```

**Flujo n8n:**
1. Webhook recibe notificación de documento subido
2. Descarga PDF de Supabase Storage
3. Extrae texto con PDF parser
4. Genera embeddings con Gemini API
5. Guarda chunks en Supabase
6. Envía email/notificación cuando termina

**Beneficio:** Procesar PDFs grandes sin bloquear el frontend

#### 2. **Generación Automática de Flashcards y Quizzes**
**Implementación sugerida:**
```
Botón "Generar Flashcards" → Webhook n8n → OpenAI → Guardar en DB
```

**Flujo n8n:**
1. Recibe request con notebook_id
2. Obtiene todos los chunks del notebook
3. Llama a OpenAI para generar flashcards
4. Parsea respuesta JSON
5. Inserta flashcards en tabla `flashcards`
6. Retorna resultado

#### 3. **Resúmenes Programados**
**Implementación sugerida:**
- Cron job diario que genera resumen semanal de tus notebooks
- Envía email con insights de tus documentos

---

## 🔧 MCP (Model Context Protocol)

### **Dónde lo usaremos:**

#### 1. **Servidor MCP para Contexto de Notebooks**
**Implementación sugerida:**

Crear un servidor MCP que exponga:
- `get_notebook_documents`: Lista documentos de un notebook
- `search_notebook`: Búsqueda semántica en notebook
- `get_document_content`: Obtiene contenido de documento

**Uso:**
Cualquier aplicación MCP-compatible (Claude Desktop, etc.) puede:
```
User: "Busca información sobre cambio climático en mi notebook"
Claude → MCP Server → Supabase → Retorna chunks relevantes
```

#### 2. **Integración con Claude Desktop**
El usuario puede usar Claude Desktop para:
- Chatear con sus notebooks desde Claude
- Generar mapas mentales usando Claude con contexto de sus docs
- Pedir a Claude que cree flashcards basadas en sus PDFs

**Ejemplo de uso:**
```bash
# Usuario en Claude Desktop
"Usando mi notebook 'Física', explícame la segunda ley de Newton"

# Claude usa MCP → busca en tu notebook → responde con contexto
```

---

## 🚀 Implementación Práctica (Simple y Funcional)

### **OPCIÓN 1: n8n Webhook para Procesamiento**

**Paso 1:** Instalar n8n
```bash
npx n8n
# O usar n8n.cloud
```

**Paso 2:** Crear workflow en n8n
1. **Webhook Node**: POST /process-document
2. **HTTP Request**: Descargar PDF de Supabase
3. **Code Node**: Extraer texto con pdf-parse
4. **HTTP Request**: Llamar a Gemini para embeddings
5. **Supabase Node**: Insertar chunks

**Paso 3:** Actualizar código para usar webhook
```typescript
// En /api/documents/upload/route.ts
// En lugar de procesar directamente, llamar a n8n
await fetch('https://tu-n8n.app/webhook/process-document', {
  method: 'POST',
  body: JSON.stringify({ documentId, userId })
})
```

### **OPCIÓN 2: MCP Server Simple**

**Crear `mcp-server/index.ts`:**
```typescript
import { MCPServer } from '@modelcontextprotocol/sdk'
import { supabaseAdmin } from '../src/lib/supabase/server'

const server = new MCPServer({
  name: 'notebooklm-mcp',
  version: '1.0.0'
})

// Tool: Buscar en notebook
server.addTool({
  name: 'search_notebook',
  description: 'Busca información en un notebook',
  parameters: {
    notebookId: { type: 'string' },
    query: { type: 'string' }
  },
  handler: async ({ notebookId, query }) => {
    // Usar tu función de búsqueda existente
    const chunks = await searchSimilarChunks(query, notebookId)
    return chunks.map(c => c.content).join('\n\n')
  }
})

server.start()
```

**Uso desde Claude Desktop:**
1. Configurar MCP server en `claude_desktop_config.json`
2. Claude puede llamar a tus notebooks directamente

---

## 📊 Comparación de Opciones

| Característica | n8n | MCP |
|----------------|-----|-----|
| **Dificultad** | Fácil (UI visual) | Media (código) |
| **Tiempo setup** | 30-60 min | 1-2 horas |
| **Uso principal** | Automatización background | Integración con AI apps |
| **Costo** | Gratis (self-hosted) | Gratis (open source) |
| **Mejor para** | Procesos async | Contexto en tiempo real |

---

## 🎯 Recomendación para tu Proyecto

### **Para cumplir requisito simple:**

**USAR n8n:**
1. Crea 1 workflow simple: "Generar resumen de notebook"
2. Expón webhook que reciba `notebookId`
3. Workflow llama a OpenAI con contexto de los docs
4. Retorna resumen

**Demostración en 5 minutos:**
- Subes PDF → Se procesa
- Botón "Generar Resumen" → Llama a n8n webhook
- n8n procesa con GPT → Retorna resumen
- Muestras el resumen

✅ **Requisito cumplido**: Integración de n8n funcional

### **Bonus (opcional) - MCP:**
Si tienes Claude Desktop instalado:
1. Crea servidor MCP básico (30 líneas de código)
2. Configura en Claude Desktop
3. Demostración: chatear con tus notebooks desde Claude

---

## 📝 Archivos que crearemos

```
/n8n-workflows/
  ├── generate-summary.json       # Workflow exportado
  └── README.md                   # Instrucciones

/mcp-server/
  ├── package.json
  ├── index.ts                    # Servidor MCP
  └── README.md

/docs/
  └── INTEGRATION.md              # Este archivo
```

---

## ⏰ Tiempo estimado

- **n8n básico**: 30 minutos
- **MCP básico**: 1 hora
- **Ambos + demo**: 2 horas

**Decisión:** ¿Quieres que implemente primero n8n (más rápido) o MCP (más cool)?
