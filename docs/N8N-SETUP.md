# 🔗 N8N Webhook - Notificaciones de Quiz

## 📋 ¿Qué hace?

Cuando completas un quiz, automáticamente:
1. ✅ Envía los resultados a n8n
2. 📧 n8n te envía un email con:
   - Tu puntuación (%)
   - Respuestas correctas/incorrectas
   - Link al notebook
   - Diseño bonito con colores (verde si aprobaste, rojo si no)

---

## 🚀 Setup Rápido (10 minutos)

### Paso 1: Instalar n8n

**Opción A - Docker (Recomendado):**
```bash
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

**Opción B - NPM:**
```bash
npm install n8n -g
n8n start
```

Abre: http://localhost:5678

---

### Paso 2: Importar el Workflow

1. En n8n, click en **"Workflows"** → **"Import from File"**
3. Selecciona uno de los archivos de workflow según prefieras:
   - `n8n/workflows/quiz-email-notification.json` (Gmail OAuth)
   - `n8n/workflows/quiz-email-notification-smtp.json` (SMTP / App Password) — recomendado si tienes problemas con OAuth
4. Se importará el workflow completo

---

### Paso 3: Configurar envío de email

Tienes dos opciones para enviar emails desde n8n. Si tu cuenta de Gmail no conecta con OAuth, usa la Opción SMTP con una contraseña de aplicación (es rápida y fiable).

Opción A - SMTP (Recomendada si OAuth falla)
1. Activa la Verificación en 2 pasos en tu cuenta de Google: https://myaccount.google.com/security
2. Crea una "Contraseña de aplicación" (App Password) para Mail:
   - Ve a: https://myaccount.google.com/apppasswords
   - Selecciona "Mail" y la plataforma que prefieras
   - Copia la contraseña de 16 caracteres
3. En n8n, abre **Credentials** → **Create** → busca **SMTP**
   - Host: smtp.gmail.com
   - Port: 465 (SSL) o 587 (TLS)
   - Secure: true (si usas 465)
   - User: tu correo (ej: `your.email@gmail.com`)
   - Password: pega la App Password de 16 caracteres
4. Guarda las credenciales con un nombre (ej: "SMTP Credentials")

Opción B - Gmail (OAuth)
1. En el workflow, click en el nodo **"Gmail"**
2. Click en **"Create New Credential"**
3. Sigue el wizard para conectar tu cuenta de Gmail vía OAuth
4. Autoriza n8n para enviar emails

---

### Paso 4: Activar el Webhook

1. Click en el nodo **"Webhook"**
2. Verás la URL del webhook, algo como:
   ```
   http://localhost:5678/webhook/quiz-completed
   ```
3. **Copia esta URL**

---

### Paso 5: Configurar tu App

1. Abre `.env.local`
2. Pega la URL del webhook:
   ```bash
   N8N_WEBHOOK_URL=http://localhost:5678/webhook/quiz-completed
   ```
3. Guarda el archivo
4. Reinicia tu servidor Next.js:
   ```bash
   npm run dev
   ```

---

### Paso 6: Activar el Workflow

1. En n8n, click en el botón **"Active"** (arriba a la derecha)
2. El workflow debe estar en verde

---

### Nota rápida: Variables en `.env.local`

Si vas a usar SMTP con App Passwords, añade estas variables a tu `.env.local` (ya hay un ejemplo en el repo):

```bash
SMTP_EMAIL=your.email@gmail.com
SMTP_APP_PASSWORD=your-16-char-app-password
```

No subas `.env.local` a Git.

---

## ✅ Probar

1. Ve a tu app
2. Completa un quiz
3. ¡Deberías recibir un email en segundos!

---

## 🎨 Personalizar el Email

Edita el nodo **"Formatear Email"** en n8n para cambiar:
- Colores
- Texto
- Diseño
- Emojis

El código JavaScript está ahí mismo, es fácil de modificar.

---

## 🔧 Troubleshooting

### No llega el email
- ✅ Verifica que el workflow esté **Active** (verde)
- ✅ Revisa la **Execution Log** en n8n
- ✅ Verifica que `N8N_WEBHOOK_URL` esté en `.env.local`

### Error 401 en Gmail
- ✅ Reconecta la credencial de Gmail
- ✅ Asegúrate de autorizar todos los permisos

### Webhook no responde
- ✅ Verifica que n8n esté corriendo (`http://localhost:5678`)
- ✅ Verifica que la URL sea correcta

---

## 🌐 Producción (Opcional)

Para usar n8n en producción:

1. **Deploy n8n en la nube:**
   - Railway: https://railway.app
   - Render: https://render.com
   - DigitalOcean: $5/mes

2. **Actualiza la URL:**
   ```bash
   N8N_WEBHOOK_URL=https://tu-n8n.com/webhook/quiz-completed
   ```

3. **Usa variables de entorno en n8n** para API keys

---

## 💡 Ideas para Expandir

Agrega más nodos al workflow:

- 📱 **Telegram/WhatsApp**: Notificación instantánea
- 📊 **Google Sheets**: Log de todos los quizzes
- 🎯 **Notion**: Guardar resultados en base de datos
- 📈 **Dashboard**: Enviar stats a un dashboard
- 🏆 **Gamificación**: Dar badges por logros

---

## 🆘 Soporte

- Documentación n8n: https://docs.n8n.io
- Comunidad: https://community.n8n.io
- Ejemplos: https://n8n.io/workflows

---

¡Listo! Ya tienes notificaciones automáticas por email. 📧✨
