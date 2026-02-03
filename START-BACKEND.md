# 🚀 CÓMO INICIAR EL BACKEND (Guía Simple)

## ❌ Error: "Failed to fetch"

Este error significa que **el backend NO está corriendo**.

---

## ✅ SOLUCIÓN (3 pasos)

### Paso 1: Ejecuta el Script de Diagnóstico

```powershell
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito"
.\check-backend.ps1
```

Este script te dirá **exactamente** qué está mal.

---

### Paso 2: Si el Backend NO Está Corriendo

**Abre PowerShell NUEVA terminal:**

```powershell
# Copia y pega TODO esto:
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\api"
npm run dev
```

**Deberías ver:**
```
🚀 Server running on http://localhost:4000
```

**⚠️ IMPORTANTE: NO CIERRES esta terminal. Déjala abierta.**

---

### Paso 3: Verifica que Funciona

**En el navegador abre:**
```
http://localhost:4000/health
```

**Deberías ver:**
```json
{
  "success": true,
  "status": "ok",
  "message": "API is running"
}
```

✅ **Si ves esto, el backend está corriendo correctamente!**

---

## 🎯 Ahora el Frontend Debería Funcionar

1. Abre `http://localhost:3000`
2. Click "Iniciar Sesión"
3. Click "Auto-rellenar demo"
4. Click "Iniciar Sesión"
5. ✅ **Debería funcionar sin error**

---

## 🔧 Si Aún No Funciona

### Verificación 1: Backend Corriendo
```powershell
# En PowerShell:
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito"
.\check-backend.ps1
```

### Verificación 2: .env.local Correcto
```powershell
# Verifica que apps\web\.env.local existe y contiene:
cat apps\web\.env.local
```

**Debe tener:**
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### Verificación 3: Hard Reload
En el navegador:
- **Chrome/Edge:** `Ctrl + Shift + R`
- O abre DevTools → Network tab → Disable cache → F5

---

## 📋 Checklist Rápido

Antes de usar el frontend:

- [ ] Backend corriendo (`cd apps/api && npm run dev`)
- [ ] Terminal del backend ABIERTA (no cerrada)
- [ ] `http://localhost:4000/health` responde
- [ ] `apps/web/.env.local` tiene `NEXT_PUBLIC_API_URL=http://localhost:4000/api`
- [ ] Frontend en `http://localhost:3000` (no otra URL)
- [ ] Hard reload en navegador (`Ctrl+Shift+R`)

---

## 💡 Tip: Mantén 2 Terminales Abiertas

**Terminal 1 - Backend (SIEMPRE abierta):**
```powershell
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\api"
npm run dev
# Dejar corriendo
```

**Terminal 2 - Frontend:**
```powershell
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\web"
npm run dev
# Dejar corriendo
```

**Ambas terminales deben estar abiertas simultáneamente.**

---

## ⚡ Quick Fix

Si tienes prisa:

```powershell
# Terminal 1
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\api"
npm run dev

# Terminal 2 (nueva ventana)
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\web"
npm run dev

# Navegador
# http://localhost:3000
```

---

**El error "Failed to fetch" desaparecerá cuando el backend esté corriendo en http://localhost:4000** 🚀
