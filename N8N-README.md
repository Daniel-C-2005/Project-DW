# 🎉 ¡Sistema de Notificaciones N8N Listo!

## ✅ Lo que se implementó:

### 1. **Webhook API** (`/api/webhooks/quiz-completed`)
- Recibe resultados del quiz
- Envía a n8n automáticamente
- Funciona incluso si n8n no está configurado

### 2. **Integración en QuizTab**
- Llama al webhook cuando completas un quiz
- Envía: puntuación, respuestas correctas/incorrectas, notebook, etc.
- No interrumpe la experiencia si falla

### 3. **Workflow N8N** (`n8n/workflows/quiz-email-notification.json`)
- Email HTML bonito con tu puntuación
- Colores según resultado (verde = aprobado, rojo = reprueba)
- Link directo al notebook
- Estadísticas detalladas

### 4. **Documentación** (`docs/N8N-SETUP.md`)
- Guía paso a paso para configurar n8n
- Instrucciones para conectar Gmail
- Troubleshooting común
- Ideas para expandir

---

## 🚀 Cómo usar:

### Paso 1: Configura n8n (10 minutos)
```bash
# Opción fácil - Docker
docker run -it --rm --name n8n -p 5678:5678 n8nio/n8n

# O con NPM
npm install n8n -g
n8n start
```

### Paso 2: Importa el workflow
1. Abre http://localhost:5678
2. Workflows → Import from File
3. Selecciona: `n8n/workflows/quiz-email-notification.json`

### Paso 3: Conecta Gmail
1. Click en nodo "Gmail"
2. Create New Credential
3. Autoriza tu cuenta

### Paso 4: Activa el webhook
1. Click en nodo "Webhook"
2. Copia la URL (ej: `http://localhost:5678/webhook/quiz-completed`)
3. Pega en `.env.local`:
   ```bash
   N8N_WEBHOOK_URL=http://localhost:5678/webhook/quiz-completed
   ```
4. Reinicia el servidor: `npm run dev`

### Paso 5: ¡Prueba!
1. Completa un quiz en tu app
2. Revisa tu email
3. ¡Deberías tener un email con tus resultados! 📧

---

## 📧 Ejemplo del Email:

```
🎉 APROBADO - 85%

Resultados del Quiz
Notebook: Mecánica Cuántica
Quiz: Principios Básicos

        85%

✅ Correctas     17
❌ Incorrectas    3
📊 Total         20

[Ver Notebook]

Completado el domingo, 3 de noviembre de 2024 a las 15:30
```

---

## 💡 Ideas para Expandir:

- **Telegram/WhatsApp**: Notificación instantánea
- **Google Sheets**: Log de todos tus quizzes
- **Notion**: Base de datos de resultados
- **Gamificación**: Badges por logros
- **Resumen semanal**: Email cada lunes con estadísticas

---

## 🔧 Troubleshooting:

### No llega el email
- ✅ Workflow activo en n8n (botón verde)
- ✅ `N8N_WEBHOOK_URL` configurado en `.env.local`
- ✅ Servidor reiniciado después de cambiar `.env.local`

### Error en Gmail
- ✅ Reconectar credencial de Gmail en n8n
- ✅ Verificar permisos autorizados

---

## 📚 Archivos Creados:

1. `/src/app/api/webhooks/quiz-completed/route.ts` - Webhook API
2. `/n8n/workflows/quiz-email-notification.json` - Workflow n8n
3. `/docs/N8N-SETUP.md` - Documentación detallada
4. `.env.local` - Variable `N8N_WEBHOOK_URL` agregada

---

## 🎯 Estado:

✅ **TODO FUNCIONAL** - Solo necesitas configurar n8n para recibir emails

Sin n8n configurado, el quiz funciona normal. Con n8n, recibes emails automáticos. 🚀

---

¿Necesitas ayuda? Lee `docs/N8N-SETUP.md` para más detalles.
