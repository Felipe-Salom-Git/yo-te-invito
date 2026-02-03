# ✅ Scanner PWA - Funcional Online

## 📁 Archivos Creados/Modificados

### Config & PWA
1. ✅ `.env.local` - API URL
2. ✅ `.env.example` - Template
3. ✅ `.gitignore` - Ignorar archivos generados
4. ✅ `public/manifest.json` - Updated con metadata PWA
5. ✅ `package.json` - Added zustand dependency

### Core Libraries
6. ✅ `lib/api.ts` - API client con token scanner
7. ✅ `lib/scanner-store.ts` - Zustand store para auth scanner

### Pages
8. ✅ `app/page.tsx` - Root redirect a login/scanner
9. ✅ `app/login/page.tsx` - Login para rol SCANNER
10. ✅ `app/scanner/page.tsx` - Pantalla principal de validación

**Total:** 10 archivos

---

## 🎯 Funcionalidades Implementadas

### 1. PWA Configuración ✅

**Service Worker:**
- ✅ `next-pwa` configurado en `next.config.js`
- ✅ Cache automático de assets estáticos
- ✅ Disabled en development
- ✅ `skipWaiting: true` para updates inmediatos

**Manifest:**
- ✅ Nombre: "Yo Te Invito Scanner"
- ✅ Short name: "Scanner"
- ✅ Display: standalone (fullscreen app-like)
- ✅ Background: #111827 (gray-900)
- ✅ Theme: #2563eb (blue-600)
- ✅ Orientation: portrait
- ✅ Icons: 192x192 + 512x512 (maskable)

**Cache Strategy:**
- ✅ Static assets cached automatically
- ✅ API calls: network-first (siempre online)
- ✅ No offline mode (requiere conexión)

---

### 2. Login con Rol Scanner ✅

**Ruta:** `/login`

**Features:**
- ✅ Form email + password
- ✅ API: `POST /auth/login`
- ✅ Validación de rol SCANNER
- ✅ Token guardado en localStorage (`scanner_token`)
- ✅ Redirect a `/scanner` si success
- ✅ Error si rol incorrecto
- ✅ Loading state
- ✅ Auto-fill demo (scanner@yoteinvito.test / demo1234)

**Store:**
```typescript
useScannerStore({
  user, isAuthenticated, isLoading,
  login(email, password),
  logout(),
  checkAuth()
})
```

---

### 3. Pantalla Principal ✅

**Ruta:** `/scanner`

**Protección:**
- ✅ Guard: solo usuarios autenticados con rol SCANNER
- ✅ Redirect a `/login` si no auth

---

#### 3.1 Seleccionar Evento

**Features:**
- ✅ Dropdown con eventos públicos
- ✅ API: `GET /events/public`
- ✅ Filtra solo `status: publicado`
- ✅ Muestra: nombre + fecha
- ✅ Store mantiene `selectedEventId`
- ✅ Recarga contador al cambiar evento

---

#### 3.2 Validar Ticket

**Features:**
- ✅ Input grande para pegar QR/token
- ✅ Enter para validar rápido
- ✅ Botón "Validar"
- ✅ API: `POST /scanner/validate`
  ```json
  {
    "ticketId": "string",
    "eventId": "string"
  }
  ```
- ✅ Loading state en botón
- ✅ Disabled si no hay evento seleccionado

**Estados visuales:**

**✓ VÁLIDO** (verde)
- Ticket validado correctamente
- Muestra nombre + DNI del comprador

**✕ INVÁLIDO** (rojo)
- Ya usado / ya validado
- Revocado
- Bloqueado
- No encontrado
- Error del servidor

**Feedback:**
- ✅ Box grande con color de fondo
- ✅ Ícono ✓ / ✕
- ✅ Mensaje claro
- ✅ Info del ticket si success
- ✅ Auto-clear input si success

---

#### 3.3 Búsqueda por DNI/Nombre

**Features:**
- ✅ Input de búsqueda
- ✅ Botón "🔍 Buscar"
- ✅ Enter para buscar rápido
- ✅ API: `GET /scanner/search?eventId=X&query=Y`
- ✅ Muestra lista de resultados
- ✅ Disabled si no hay evento seleccionado

**Resultados:**
- ✅ Card por cada ticket encontrado
- ✅ Nombre completo
- ✅ DNI
- ✅ Código de ticket
- ✅ Badge de estado con color
- ✅ Empty state si no hay resultados

**Badge Estados:**
- ACTIVO: verde
- VALIDADO: azul
- REVOCADO: rojo
- BLOQUEADO: naranja
- ANULADO: gris

---

#### 3.4 Contador Validados vs Aforo

**Features:**
- ✅ Card destacado con gradiente
- ✅ Muestra: `Validados / Capacidad`
- ✅ Calcula % ocupación
- ✅ Barra de progreso visual
- ✅ Se actualiza automáticamente después de validar
- ✅ Solo visible si hay evento seleccionado

**Cálculo:**
- Obtiene tickets del evento con `GET /scanner/search?eventId=X`
- Cuenta tickets con `status: VALIDADO`
- Compara con `event.capacity`

**Nota:** Si el API tiene endpoint específico para stats, se puede usar en lugar del cálculo.

---

## 🎨 UI Design

### Color Scheme
- Background: `gray-900` (#111827)
- Cards: `gray-800` (#1f2937)
- Primary: `blue-600` (#2563eb)
- Success: `green-500`
- Error: `red-500`
- Warning: `orange-500`

### Typography
- Títulos: `text-xl` / `text-2xl` bold white
- Body: `text-base` / `text-lg` white
- Secondary: `text-sm` gray-400

### Components
- Cards: rounded-xl con shadow-lg
- Inputs: py-3/py-4 con border-2
- Buttons: px-6/px-8 py-3/py-4 font-bold
- Badges: px-3 py-1 rounded-full

### Mobile-First
- Max width: 4xl (responsive)
- Padding: p-4
- Gap: space-y-6
- Touch-friendly: py-4 en botones

---

## 🚀 Cómo Probar

### Setup
```bash
# Backend (necesario)
cd apps/api
pnpm dev
# → http://localhost:4000

# Scanner PWA
cd apps/scanner
pnpm install  # Primera vez para instalar zustand
pnpm dev
# → http://localhost:3001
```

---

### Test 1: PWA Installation

**Desktop:**
```
1. Chrome: http://localhost:3001
2. DevTools → Application → Manifest
   ✓ Manifest.json loaded
   ✓ Service Worker registered

3. Address bar → Install icon (+)
4. Click "Install"
   ✓ App opens as standalone window
   ✓ No browser chrome visible
```

**Mobile (testing):**
```
1. Chrome mobile → http://[your-ip]:3001
2. Menu → "Add to Home Screen"
3. Tap app icon
   ✓ Fullscreen app-like experience
```

---

### Test 2: Login como Scanner

```
1. http://localhost:3001
2. Auto-redirect a /login
3. Click "Auto-rellenar demo"
   → Email: scanner@yoteinvito.test
   → Password: demo1234
4. Click "Iniciar Sesión"

Expected:
✓ Loading "Iniciando..."
✓ Redirect a /scanner
✓ Header muestra nombre del scanner
```

**Test rol incorrecto:**
```
1. Login con admin@yoteinvito.test
2. Expected:
   ✕ Error: "Acceso denegado. Solo usuarios con rol Scanner"
```

---

### Test 3: Seleccionar Evento

```
En /scanner:
1. Dropdown "Seleccionar Evento"
2. Ver lista de eventos publicados
3. Seleccionar uno

Expected:
✓ Evento seleccionado
✓ Contador aparece con validados/aforo
✓ Input QR + Search habilitados
```

---

### Test 4: Validar Ticket Válido

```
1. Seleccionar evento
2. Obtener ticketId real:
   - Desde admin panel
   - O desde base de datos
   - O generar orden de prueba
3. Pegar ticketId en input QR
4. Click "Validar"

Expected:
✓ Loading en botón
✓ Box verde "✓ VÁLIDO"
✓ Mensaje de éxito
✓ Nombre + DNI del comprador
✓ Input se limpia
✓ Contador incrementa
```

---

### Test 5: Validar Ticket Ya Usado

```
1. Validar mismo ticket nuevamente
2. Expected:
   ✕ Box rojo "✕ INVÁLIDO"
   ✕ Mensaje: "Ticket ya validado"
```

---

### Test 6: Buscar por DNI

```
1. Input búsqueda: "12345678" (DNI de demo)
2. Click "🔍 Buscar"

Expected:
✓ Loading en botón
✓ Lista de tickets con ese DNI
✓ Cada card muestra:
  - Nombre completo
  - DNI
  - Código
  - Badge de estado
```

---

### Test 7: Buscar por Nombre

```
1. Input búsqueda: "Juan"
2. Click "Buscar"

Expected:
✓ Tickets que contengan "Juan" en nombre
✓ Case-insensitive search
```

---

### Test 8: Contador Actualiza

```
1. Evento seleccionado con N validados
2. Validar un ticket nuevo
3. Expected:
   ✓ Contador cambia de N a N+1
   ✓ % ocupación actualiza
   ✓ Barra de progreso avanza
```

---

### Test 9: Sin Evento Seleccionado

```
1. No seleccionar evento
2. Intentar validar

Expected:
✕ Box rojo: "Selecciona un evento primero"

3. Intentar buscar

Expected:
✓ Botones disabled
✓ Contador no visible
```

---

### Test 10: Logout

```
1. Header → "Salir"
2. Expected:
   ✓ Token removed
   ✓ Redirect a /login
   ✓ Volver a /scanner → redirect /login
```

---

## 🔌 API Endpoints Consumidos

### Auth
```
POST /auth/login
{
  "email": "scanner@yoteinvito.test",
  "password": "demo1234"
}

Response:
{
  "success": true,
  "data": {
    "token": "jwt...",
    "user": { "role": "SCANNER", ... }
  }
}
```

```
GET /auth/me
Headers: Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": { "role": "SCANNER", ... }
}
```

---

### Events
```
GET /events/public

Response:
{
  "success": true,
  "data": [
    {
      "id": "event-1",
      "name": "Festival 2026",
      "date": "2026-12-31T20:00:00Z",
      "location": "Estadio",
      "capacity": 5000,
      "status": "publicado"
    }
  ]
}
```

---

### Scanner Validate
```
POST /scanner/validate
Headers: Authorization: Bearer {token}
{
  "ticketId": "ticket-123",
  "eventId": "event-1"
}

Response (success):
{
  "success": true,
  "message": "Ticket validado correctamente",
  "data": {
    "ticket": {
      "id": "ticket-123",
      "buyerFirstName": "Juan",
      "buyerLastName": "Pérez",
      "buyerDni": "12345678",
      "status": "VALIDADO"
    }
  }
}

Response (already validated):
{
  "success": false,
  "error": "Ticket ya validado",
  "data": {
    "alreadyValidated": true
  }
}
```

---

### Scanner Search
```
GET /scanner/search?eventId=event-1&query=Juan
Headers: Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": [
    {
      "id": "ticket-123",
      "code": "TKT-001",
      "buyerFirstName": "Juan",
      "buyerLastName": "Pérez",
      "buyerDni": "12345678",
      "status": "VALIDADO"
    }
  ]
}
```

---

## 📱 PWA Features

### Install Prompt
- ✅ Aparece automáticamente en Chrome/Edge
- ✅ Icon en address bar
- ✅ "Add to Home Screen" en mobile

### Standalone Mode
- ✅ No browser chrome
- ✅ Fullscreen app-like
- ✅ Custom theme color

### Offline (Limited)
- ✅ Static assets cached
- ❌ API calls requieren conexión
- ⚠️ Modo offline completo: TODO futuro

---

## 🎨 Icons TODO

**Current:**
- ⚠️ Icons placeholders en manifest
- ⚠️ `public/icon-192.png` y `public/icon-512.png` deben crearse

**Crear manualmente:**

1. **Icon 192x192:**
   - Background: #111827 (gray-900)
   - Emoji/Text: 🎫 o "SC"
   - Border radius: 20% (rounded)
   - Format: PNG

2. **Icon 512x512:**
   - Same design, mayor resolución
   - Maskable safe area (80% del tamaño)

**Herramientas:**
- Figma / Canva
- PWA Asset Generator
- Favicon.io

---

## ✨ Features Destacadas

### 1. Validación Rápida ⚡
- Input grande touch-friendly
- Enter para validar
- Auto-clear después de validar
- Feedback visual inmediato

### 2. Búsqueda Inteligente 🔍
- Por DNI o nombre
- Case-insensitive
- Lista completa de tickets
- Estados claros con badges

### 3. Contador en Tiempo Real 📊
- Actualiza automáticamente
- Barra de progreso visual
- % ocupación
- Gradient destacado

### 4. Mobile-First 📱
- Diseño optimizado para móvil
- Touch-friendly buttons
- Scrollable search results
- Portrait orientation

### 5. PWA Ready 🚀
- Installable
- Standalone mode
- Service worker
- Fast loading

---

## 🚧 Limitaciones Actuales

### Online Only
- ⚠️ Requiere conexión a internet
- ⚠️ No funciona offline
- ⚠️ No cache de eventos/tickets

**Razón:** Validación debe ser atómica en servidor para evitar doble-entrada.

### Futuro Offline (TODO):
```
[ ] Sync queue cuando offline
[ ] Cache eventos + tickets
[ ] Validar localmente con sync posterior
[ ] Conflict resolution
[ ] Background sync API
```

---

## 🔐 Seguridad

### Token Management
- ✅ Token guardado en localStorage (`scanner_token`)
- ✅ Auto-inyectado en headers
- ✅ Verificación de rol en cada request
- ✅ Logout limpia token

### Role-Based Access
- ✅ Solo rol SCANNER puede usar app
- ✅ Verificado en login
- ✅ Verificado en checkAuth
- ✅ Backend valida en cada endpoint

---

## ✅ Status

**Completado:**
- ✅ PWA configurado (manifest + service worker)
- ✅ Login con rol scanner
- ✅ Seleccionar evento (dropdown API)
- ✅ Input QR/token + validar
- ✅ Estados: válido / ya usado / revocado / error
- ✅ Búsqueda DNI/nombre
- ✅ Contador validados vs aforo
- ✅ UI rápida y funcional
- ✅ Mobile-first design
- ✅ No extras (clean & simple)

**TODO:**
- [ ] Icons 192x192 y 512x512 (crear manualmente)
- [ ] Modo offline (scope futuro)
- [ ] Notificaciones push (scope futuro)

---

**PWA Scanner funcional online!** 🎉  
Listo para validar tickets en eventos! 🎫✅
