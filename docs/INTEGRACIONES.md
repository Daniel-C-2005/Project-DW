# 🔌 Integraciones: n8n y MCP

## 📋 Resumen
Este documento explica dónde y cómo implementar las integraciones de **n8n** (automatización) y **MCP** (Model Context Protocol).

---

## 1️⃣ n8n - Automatización de Workflows

### 🎯 ¿Dónde implementarlo?

**Casos de uso recomendados:**

#### A) **Generación automática de resúmenes cuando se sube un documento**
- **Ubicación**: `/src/app/api/documents/process/route.ts` (después de procesar chunks)
- **Flujo**:
  1. Usuario sube PDF → se procesa → se generan chunks
  2. **Webhook a n8n** con `documentId`
  3. n8n ejecuta workflow:
     - Obtiene chunks del documento
     - Llama a OpenAI para generar resumen
     - Guarda resumen en `documents.summary`
     - Envía email al usuario (opcional)

#### B) **Notificaciones cuando se completa un mapa mental**
- **Ubicación**: `/src/app/api/mindmap/generate/route.ts` (después de guardar)
- **Flujo**:
  1. IA genera mapa mental
  2. **Webhook a n8n** con `mindmapId`, `userId`
  3. n8n envía notificación por:
     - Email
     - Slack
     - Discord
     - Telegram

#### C) **Backup automático de notebooks**
- **Ubicación**: Cron job en n8n (cada 24 horas)
- **Flujo**:
  1. n8n ejecuta workflow programado
  2. Hace GET a `/api/notebooks` (con API key)
  3. Exporta datos a JSON
  4. Sube a Google Drive / Dropbox
  5. Envía reporte por email

### 🛠️ Implementación práctica

**1. Crear webhook en n8n:**
```
https://tu-n8n-instance.com/webhook/notebooklm-document-processed
```

**2. Agregar al código:**
```typescript
// En /src/app/api/documents/process/route.ts
// Después de guardar chunks exitosamente:

try {
  await fetch(process.env.N8N_WEBHOOK_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event: 'document_processed',
      documentId: doc.id,
      userId: user.id,
      title: doc.title,
      chunksCount: chunks.length,
      timestamp: new Date().toISOString()
    })
  })
  console.log('📨 Webhook enviado a n8n')
} catch (error) {
  console.error('Error enviando webhook:', error)
  // No bloquear el flujo si falla
}
```

**3. Variables de entorno (.env.local):**
```env
N8N_WEBHOOK_URL=https://tu-n8n.com/webhook/document-processed
N8N_API_KEY=tu-api-key-secreta
```

### 📊 Ejemplos de workflows n8n

#### Workflow 1: Auto-resumen de documentos
```
Webhook Trigger (recibe documentId)
  ↓
HTTP Request (GET /api/documents/:id/chunks)
  ↓
OpenAI (genera resumen de 200 palabras)
  ↓
Supabase (UPDATE documents SET summary = ...)
  ↓
Gmail/SendGrid (envía email al usuario)
```

#### Workflow 2: Exportar notebook completo
```
Schedule Trigger (cada semana)
  ↓
HTTP Request (GET /api/notebooks)
  ↓
Loop sobre notebooks
  ↓
Google Drive (crear carpeta + subir PDFs)
  ↓
Slack (notificar backup completado)
```

---

## 2️⃣ MCP - Model Context Protocol

### 🎯 ¿Qué es MCP?
Es el protocolo de Anthropic para que Claude Desktop pueda acceder a contextos externos (bases de datos, APIs, archivos).

### 🎯 ¿Dónde implementarlo?

**Crear un servidor MCP que exponga tus notebooks a Claude:**

#### Ubicación recomendada:
```
/mcp-server/
  ├── package.json
  ├── tsconfig.json
  └── src/
      └── index.ts  (servidor MCP)
```

### 🛠️ Implementación práctica

**1. Crear servidor MCP:**

```typescript
// mcp-server/src/index.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

const server = new Server(
  {
    name: 'notebooklm-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      resources: {},
      tools: {},
    },
  }
);

// Tool: Buscar en notebooks
server.setRequestHandler('tools/call', async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'search_notebooks') {
    const { query } = args as { query: string };
    
    // Buscar en documentos
    const { data } = await supabase
      .from('document_chunks')
      .select('content, document:documents(title)')
      .textSearch('content', query)
      .limit(5);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(data, null, 2),
        },
      ],
    };
  }

  if (name === 'get_notebook') {
    const { notebookId } = args as { notebookId: string };
    
    const { data: notebook } = await supabase
      .from('notebooks')
      .select(`
        *,
        documents(title, file_name),
        mindmaps(title, content),
        flashcards(question, answer)
      `)
      .eq('id', notebookId)
      .single();

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(notebook, null, 2),
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

// Listar herramientas disponibles
server.setRequestHandler('tools/list', async () => {
  return {
    tools: [
      {
        name: 'search_notebooks',
        description: 'Busca contenido en todos los notebooks del usuario',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Texto a buscar',
            },
          },
          required: ['query'],
        },
      },
      {
        name: 'get_notebook',
        description: 'Obtiene información completa de un notebook',
        inputSchema: {
          type: 'object',
          properties: {
            notebookId: {
              type: 'string',
              description: 'ID del notebook',
            },
          },
          required: ['notebookId'],
        },
      },
    ],
  };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('NotebookLM MCP Server running');
}

main();
```

**2. package.json del servidor MCP:**
```json
{
  "name": "notebooklm-mcp-server",
  "version": "1.0.0",
  "type": "module",
  "bin": {
    "notebooklm-mcp": "./build/index.js"
  },
  "scripts": {
    "build": "tsc",
    "start": "node build/index.js"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "@supabase/supabase-js": "^2.45.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "@types/node": "^22.0.0"
  }
}
```

**3. Configurar Claude Desktop:**

Editar `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS)  
o `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "notebooklm": {
      "command": "node",
      "args": [
        "C:\\Users\\danie\\Desktop\\DW Project\\mcp-server\\build\\index.js"
      ],
      "env": {
        "SUPABASE_URL": "https://zvkdlkajnabzbegsmlqy.supabase.co",
        "SUPABASE_SERVICE_KEY": "tu-service-key-aqui"
      }
    }
  }
}
```

**4. Usar en Claude Desktop:**
```
Usuario: "Busca información sobre física cuántica en mis notebooks"

Claude: [usa search_notebooks tool]
        Encontré 3 documentos relacionados con física cuántica:
        1. Tema_1F.pdf - contiene información sobre...
```

---

## 🎯 Dónde usar cada uno

### ✅ Usa **n8n** para:
- Automatizaciones que NO necesitan interacción inmediata
- Procesos en segundo plano (resúmenes, backups)
- Notificaciones y alertas
- Integraciones con servicios externos (Slack, Gmail, etc.)
- Workflows complejos multi-paso

### ✅ Usa **MCP** para:
- Dar acceso a Claude Desktop a tus datos
- Búsquedas semánticas desde Claude
- Análisis interactivo de notebooks
- Consultas en tiempo real

---

## 📝 Resumen de ubicaciones

| Integración | Archivo | Cuándo |
|-------------|---------|---------|
| **n8n webhook** | `/src/app/api/documents/process/route.ts` | Después de procesar documento |
| **n8n webhook** | `/src/app/api/mindmap/generate/route.ts` | Después de generar mapa |
| **n8n cron** | Externo (n8n UI) | Backup programado cada 24h |
| **MCP server** | `/mcp-server/src/index.ts` | Servidor independiente |
| **MCP config** | Claude Desktop config | Configuración del cliente |

---

## 🚀 Próximos pasos

1. **Instalar n8n** (local o cloud):
   ```bash
   npx n8n
   # O usar n8n cloud: https://app.n8n.io
   ```

2. **Crear primer webhook** en n8n UI

3. **Agregar código de webhook** en `process/route.ts`

4. **Crear carpeta MCP**:
   ```bash
   mkdir mcp-server
   cd mcp-server
   npm init -y
   npm install @modelcontextprotocol/sdk @supabase/supabase-js
   ```

5. **Configurar Claude Desktop** con el servidor MCP

---

¿Necesitas ayuda con alguna integración específica? 🤔
