# 🔐 Guía Rápida: Configurar Credenciales

## Paso 1: Supabase

### A. Obtener credenciales
1. Ve a https://supabase.com/dashboard
2. Selecciona tu proyecto (o crea uno nuevo)
3. En el menú lateral: **Settings** → **API**
4. Encontrarás:
   ```
   Project URL: https://xxxxx.supabase.co
   anon public key: eyJhbGciOiJIUzI1NiI...
   service_role key: eyJhbGciOiJIUzI1NiI... (click "Reveal")
   ```
5. Copia estos valores a tu `.env.local`

### B. Configurar Storage
1. En el menú lateral: **Storage**
2. Click "Create bucket"
3. Nombre: `documents`
4. Marcar como **Private**
5. Click "Save"

### C. Ejecutar Schema SQL
1. En el menú lateral: **SQL Editor**
2. Click "New query"
3. Abre el archivo `sql/schema.sql` de tu proyecto
4. Copia TODO el contenido
5. Pégalo en el editor SQL
6. Click "Run" (o presiona Ctrl+Enter)
7. Deberías ver: "Success. No rows returned"

**Verifica que se crearon las tablas:**
- Ve a **Database** → **Tables**
- Deberías ver: `conversations`, `messages`, `documents`, `document_chunks`

---

## Paso 2: Google Gemini AI

### Obtener API Key
1. Ve a https://makersuite.google.com/app/apikey
2. Inicia sesión con tu cuenta de Google
3. Click "Create API Key"
4. Selecciona un proyecto de Google Cloud (o crea uno nuevo)
5. Copia la API Key generada
6. Pégala en `.env.local` en `GOOGLE_AI_API_KEY`

**Nota:** La API de Gemini tiene límites gratuitos. Para más info:
https://ai.google.dev/pricing

---

## Paso 3: Verificar configuración

Una vez que hayas editado `.env.local` con tus credenciales reales:

```powershell
# Detén el servidor si está corriendo (Ctrl+C)
# Reinicia el servidor de desarrollo
npm run dev
```

Ve a http://localhost:3000

### Probar el flujo:
1. **Registrarse**: Click en "Registrarse" → Ingresa email y contraseña
2. **Verificar email** (si Supabase lo requiere en tu configuración)
3. **Iniciar sesión**
4. **Subir documento**: Ve a "Documentos" → Sube un PDF pequeño
5. **Preguntar**: Ve a "Chat" → Haz una pregunta sobre tu documento

---

## ⚠️ Problemas comunes

### Error: "Invalid API key"
- Verifica que copiaste la key completa (sin espacios extra)
- La key debe empezar con `eyJ...`

### Error: "Failed to upload"
- Verifica que el bucket `documents` existe
- Verifica que las políticas RLS están configuradas

### Error: "Authentication failed"
- Verifica la URL de Supabase (debe incluir https://)
- Verifica que la anon key es correcta

### El chat no responde
- Verifica tu Google AI API key
- Revisa la consola del navegador (F12) para ver errores

---

## 📋 Checklist final

- [ ] Proyecto Supabase creado
- [ ] URL y keys copiadas a `.env.local`
- [ ] Bucket `documents` creado en Storage
- [ ] Schema SQL ejecutado (tablas creadas)
- [ ] Google AI API key obtenida y configurada
- [ ] Servidor reiniciado (`npm run dev`)
- [ ] Registro de usuario funcionando
- [ ] Login funcionando
- [ ] Upload de documento funcionando
- [ ] Chat funcionando

¡Una vez completado todo, tu app RAG estará 100% operativa! 🚀
