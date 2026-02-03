# ✅ Admin & Productora Panels - Conectados al API Real

## 📁 Archivos Creados/Modificados

### Core Libraries
1. ✅ `lib/toast.tsx` - Sistema de toasts para feedback
2. ✅ `lib/admin-api.ts` - API helpers (events + tickets)

### Components
3. ✅ `components/table.tsx` - Componente de tabla reutilizable

### Admin Pages
4. ✅ `app/admin/layout.tsx` - Updated con ToastContainer
5. ✅ `app/admin/eventos/page.tsx` - Lista eventos con filtros + acciones
6. ✅ `app/admin/eventos/[id]/page.tsx` - Detalle evento + tickets + revocar

### Productora Pages
7. ✅ `app/productora/layout.tsx` - Updated con ToastContainer
8. ✅ `app/productora/eventos/page.tsx` - Lista eventos propios
9. ✅ `app/productora/eventos/crear/page.tsx` - Form crear evento
10. ✅ `app/productora/eventos/[id]/page.tsx` - Detalle + tickets + cortesías (TODO)

**Total:** 10 archivos

---

## 🎯 Funcionalidades Implementadas

### 🔴 Panel Admin

#### 1. Listar Eventos por Estado
**Ruta:** `/admin/eventos`

**Features:**
- ✅ Lista todos los eventos de la plataforma
- ✅ Filtros por estado:
  - Todos
  - Pendiente
  - Publicado
  - Pausado
  - Cancelado
- ✅ Stats cards por estado
- ✅ Badges de estado con colores
- ✅ Loading state

**Columnas Tabla:**
- Evento (nombre + categoría)
- Fecha
- Ubicación
- Estado
- Capacidad
- Acciones

**API:** `GET /events` (con auth)

---

#### 2. Aprobar/Pausar/Cancelar Eventos
**Acciones disponibles:**

**Aprobar** (pendiente → publicado)
- Botón verde "✓ Aprobar"
- Solo visible si estado = pendiente
- API: `POST /events/:id/approve`

**Pausar** (publicado → pausado)
- Botón naranja "⏸ Pausar"
- Solo visible si estado = publicado
- API: `POST /events/:id/pause`

**Cancelar** (pendiente/publicado → cancelado)
- Botón rojo "✕ Cancelar"
- Prompt para motivo (opcional)
- API: `POST /events/:id/cancel` con `{ reason }`

**Feedback:**
- ✅ Toast success al completar
- ✅ Toast error si falla
- ✅ Loading state en botón activo
- ✅ Recarga automática después de acción

---

#### 3. Ver Tickets del Evento
**Ruta:** `/admin/eventos/:id`

**Features:**
- ✅ Detalles del evento (nombre, fecha, ubicación, etc.)
- ✅ Imagen del evento
- ✅ Lista completa de tickets del evento
- ✅ Loading state

**Columnas Tabla Tickets:**
- Código (8 chars)
- Comprador (nombre completo)
- DNI
- Estado (badge)
- Precio

**API:** `GET /tickets?eventId=:id`

---

#### 4. Revocar Ticket
**Acción:** Botón "✕ Revocar" en cada ticket

**Features:**
- ✅ Solo visible si ticket NO está revocado/anulado
- ✅ Prompt para motivo (opcional)
- ✅ API: `POST /tickets/:id/revoke` con `{ reason }`
- ✅ Toast feedback
- ✅ Recarga tickets después de revocar

---

### 🟣 Panel Productora

#### 1. Listar Eventos Propios
**Ruta:** `/productora/eventos`

**Features:**
- ✅ Lista solo los eventos de la productora autenticada
- ✅ Stats cards por estado (pendiente, publicado, pausado, cancelado)
- ✅ Tabla con todos los eventos
- ✅ Link a detalle de cada evento
- ✅ CTA "Crear Evento"
- ✅ Empty state si no tiene eventos

**API:** `GET /events` (con auth - backend filtra por productoraId)

---

#### 2. Crear Evento
**Ruta:** `/productora/eventos/crear`

**Form Fields:**
- ✅ Nombre * (text)
- ✅ Descripción * (textarea)
- ✅ Fecha y Hora * (datetime-local)
- ✅ Ubicación * (text)
- ✅ Capacidad * (number)
- ✅ Categoría (select - Música, Tech, Comedia, Arte, etc.)
- ✅ URL Imagen (url - opcional)

**Features:**
- ✅ Validación HTML5 requerido
- ✅ API: `POST /events`
- ✅ Evento creado con estado "pendiente"
- ✅ Toast success + redirect a lista
- ✅ Toast error si falla

**Nota:** El evento queda pendiente de aprobación por admin.

---

#### 3. Detalle Evento con Tickets
**Ruta:** `/productora/eventos/:id`

**Features:**
- ✅ Info completa del evento
- ✅ Stats cards:
  - Tickets vendidos
  - Ingresos totales (ARS)
  - Ocupación (% con barra de progreso)
- ✅ Lista de tickets vendidos
- ✅ Estado de cada ticket
- ✅ Botón recargar

**Columnas Tabla Tickets:**
- Código
- Comprador
- DNI
- Email
- Estado
- Precio

**API:** 
- `GET /events/:id/public` (evento)
- `GET /tickets?eventId=:id` (tickets)

---

#### 4. Generar Cortesías (TODO)
**Status:** UI lista, funcionalidad pendiente

**Features actuales:**
- ✅ Sección destacada con diseño
- ✅ Botón "➕ Generar Cortesía"
- ✅ Banner de TODO visible
- ✅ Toast warning + info al clickear

**TODO Claro:**
```
⚠️ TODO: Funcionalidad en desarrollo
Se requiere endpoint POST /tickets/courtesy en el API

Payload esperado:
{
  "eventId": "string",
  "tandaId": "string",
  "quantity": number,
  "recipientEmail": "string",
  "recipientName": "string",
  "notes": "string"
}
```

**Implementación futura:**
1. Backend: crear endpoint `POST /tickets/courtesy`
2. Frontend: form modal con campos
3. Generar tickets con precio $0 y tipo "cortesía"
4. Enviar por email al destinatario

---

## 🎨 UI Components

### Toast System
**Ubicación:** `lib/toast.tsx`

**Tipos:**
- ✅ Success (verde)
- ✅ Error (rojo)
- ✅ Warning (amarillo)
- ✅ Info (azul)

**Features:**
- Auto-dismiss después de 5s
- Manual dismiss con ✕
- Animación slide-in-from-right
- Stack múltiples toasts
- Zustand state management

**Uso:**
```typescript
import { toast } from '@/lib/toast';

toast.success('Evento aprobado!');
toast.error('Error al cargar datos');
toast.warning('Funcionalidad en desarrollo');
toast.info('Se requiere aprobación de admin');
```

---

### Table Component
**Ubicación:** `components/table.tsx`

**Components:**
- `<Table>` - Wrapper
- `<TableHeader>` - thead
- `<TableBody>` - tbody
- `<TableRow>` - tr con hover
- `<TableHead>` - th con estilos
- `<TableCell>` - td con estilos

**Features:**
- Hover row effect
- Responsive overflow-x-auto
- Estilos consistentes
- Border collapse

**Uso:**
```tsx
<Table>
  <TableHeader>
    <TableHead>Nombre</TableHead>
    <TableHead>Email</TableHead>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Juan</TableCell>
      <TableCell>juan@example.com</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

---

## 🔌 API Integration

### Events API
**Archivo:** `lib/admin-api.ts`

**Methods:**

```typescript
eventsApi.getEvents(filters?: { status?: string })
// GET /events
// Returns: Event[]

eventsApi.createEvent(data)
// POST /events
// Returns: { success, data?, error? }

eventsApi.approveEvent(eventId)
// POST /events/:id/approve
// Returns: { success, error? }

eventsApi.pauseEvent(eventId)
// POST /events/:id/pause
// Returns: { success, error? }

eventsApi.cancelEvent(eventId, reason?)
// POST /events/:id/cancel
// Returns: { success, error? }
```

---

### Tickets API
**Archivo:** `lib/admin-api.ts`

**Methods:**

```typescript
ticketsApi.getTickets(filters?: { eventId?: string })
// GET /tickets
// Returns: Ticket[]

ticketsApi.revokeTicket(ticketId, reason?)
// POST /tickets/:id/revoke
// Returns: { success, error? }
```

---

## 🚀 Cómo Probar

### Setup
```bash
# Terminal 1: Backend
cd apps/api
pnpm dev
# → http://localhost:4000

# Terminal 2: Frontend
cd apps/web
pnpm dev
# → http://localhost:3000
```

---

### Test Admin Panel

#### 1. Login como Admin
```
1. http://localhost:3000/login
2. Click "Admin" (admin@yoteinvito.test / demo1234)
3. Redirect a /admin
```

#### 2. Navegar a Eventos
```
1. Click sidebar "🎉 Eventos"
2. URL: /admin/eventos
```

**Expected:**
- ✅ Lista de eventos visible
- ✅ Filtros funcionan (Todos, Pendiente, Publicado, etc.)
- ✅ Badges de estado con colores

#### 3. Aprobar Evento Pendiente
```
1. Buscar evento con estado "pendiente" (badge amarillo)
2. Click "✓ Aprobar"
3. Esperar loading
```

**Expected:**
- ✅ Toast "Evento aprobado" (verde)
- ✅ Lista se recarga
- ✅ Evento ahora muestra badge "publicado" (verde)

#### 4. Pausar Evento Publicado
```
1. Buscar evento con estado "publicado" (badge verde)
2. Click "⏸ Pausar"
```

**Expected:**
- ✅ Toast "Evento pausado" (verde)
- ✅ Estado cambia a "pausado" (naranja)

#### 5. Cancelar Evento
```
1. Buscar evento publicado o pendiente
2. Click "✕ Cancelar"
3. Prompt aparece → escribir motivo (ej: "Lluvia") → OK
```

**Expected:**
- ✅ Toast "Evento cancelado" (verde)
- ✅ Estado cambia a "cancelado" (rojo)

#### 6. Ver Tickets de Evento
```
1. Click "Ver Detalles" en cualquier evento
2. URL: /admin/eventos/:id
```

**Expected:**
- ✅ Detalles del evento visible
- ✅ Tabla de tickets visible
- ✅ Cada ticket con badge de estado

#### 7. Revocar Ticket
```
1. En detalle de evento con tickets
2. Buscar ticket con estado ACTIVO o VALIDADO
3. Click "✕ Revocar"
4. Prompt → escribir motivo → OK
```

**Expected:**
- ✅ Toast "Ticket revocado" (verde)
- ✅ Lista se recarga
- ✅ Ticket ahora estado "REVOCADO" (rojo)
- ✅ Botón "Revocar" ya no visible

---

### Test Productora Panel

#### 1. Login como Productora
```
1. Logout (si está como admin)
2. http://localhost:3000/login
3. Click "Productora" (productora@yoteinvito.test / demo1234)
4. Redirect a /productora
```

#### 2. Navegar a Eventos
```
1. Click sidebar "🎉 Mis Eventos"
2. URL: /productora/eventos
```

**Expected:**
- ✅ Lista solo eventos de esta productora
- ✅ Stats cards con contadores
- ✅ Si no tiene eventos → empty state con CTA

#### 3. Crear Nuevo Evento
```
1. Click "➕ Crear Evento"
2. URL: /productora/eventos/crear
3. Llenar form:
   - Nombre: "Test Event"
   - Descripción: "Descripción test"
   - Fecha: 2026-12-31 20:00
   - Ubicación: "Test Venue"
   - Capacidad: 500
   - Categoría: Música
4. Click "✓ Crear Evento"
```

**Expected:**
- ✅ Toast "Evento creado! Pendiente de aprobación" (verde)
- ✅ Redirect a /productora/eventos
- ✅ Evento aparece en lista con estado "pendiente"

#### 4. Ver Detalle de Evento
```
1. En /productora/eventos
2. Click "Ver Detalles" en cualquier evento
3. URL: /productora/eventos/:id
```

**Expected:**
- ✅ Info del evento
- ✅ Stats cards (vendidos, ingresos, ocupación)
- ✅ Barra de progreso de ocupación
- ✅ Tabla de tickets vendidos
- ✅ Sección "Generar Cortesías" con TODO

#### 5. Intentar Generar Cortesía
```
1. En detalle de evento
2. Scroll down a sección "🎁 Generar Cortesías"
3. Click "➕ Generar Cortesía"
```

**Expected:**
- ✅ Toast warning "Funcionalidad de cortesías en desarrollo" (amarillo)
- ✅ Toast info "TODO: Implementar endpoint..." (azul)
- ✅ Banner TODO visible en UI

---

## 🧪 Smoke Tests

### Test 1: Admin Login & Events List
```bash
1. Login como admin
2. Click "Eventos"
3. Verificar lista carga
4. Click filtro "Pendiente"
5. Verificar filtra correctamente
✓ PASS
```

### Test 2: Admin Approve Event
```bash
1. Login como admin
2. Ir a eventos
3. Buscar evento pendiente
4. Click "Aprobar"
5. Verificar toast + estado cambia
✓ PASS
```

### Test 3: Admin Revoke Ticket
```bash
1. Login como admin
2. Ir a evento con tickets
3. Click "Revocar" en ticket
4. Ingresar motivo
5. Verificar toast + ticket revocado
✓ PASS
```

### Test 4: Productora Create Event
```bash
1. Login como productora
2. Click "Crear Evento"
3. Llenar form
4. Submit
5. Verificar evento creado con estado pendiente
✓ PASS
```

### Test 5: Productora View Stats
```bash
1. Login como productora
2. Ir a evento con tickets vendidos
3. Verificar stats cards (vendidos, ingresos, ocupación)
4. Verificar barra de progreso actualiza
✓ PASS
```

### Test 6: Courtesy TODO Visible
```bash
1. Login como productora
2. Ir a detalle de evento
3. Scroll a "Generar Cortesías"
4. Verificar banner TODO visible
5. Click botón → toasts aparecen
✓ PASS
```

---

## 🔐 Guards por Rol

### Admin Routes
**Protected:** `/admin/**`
**Allowed:** `ADMIN` only

**Redirect:**
- No auth → `/login`
- Wrong role → `/`

**Implementation:** `<RoleGuard allowedRoles={['ADMIN']}>`

---

### Productora Routes
**Protected:** `/productora/**`
**Allowed:** `PRODUCTORA` only

**Redirect:**
- No auth → `/login`
- Wrong role → `/`

**Implementation:** `<RoleGuard allowedRoles={['PRODUCTORA']}>`

---

### API Role-Based Filtering
**Backend:**
- Admin: ve todos los eventos
- Productora: solo ve sus eventos (filtrado por `productoraId`)

**Tickets:**
- Admin: ve todos los tickets
- Productora: solo tickets de sus eventos

---

## ✨ Features Destacadas

### 1. Feedback Inmediato con Toasts ⭐
- Todas las acciones tienen feedback visual
- Success/error/warning/info
- Auto-dismiss + manual dismiss
- Stack múltiples toasts

### 2. Loading States 🔄
- Spinner al cargar listas
- Loading en botones durante acción
- Disabled state mientras procesa

### 3. Filtros Dinámicos 🔍
- Admin puede filtrar por estado
- Botones activos con highlight
- Recarga automática al cambiar filtro

### 4. Stats en Tiempo Real 📊
- Productora ve stats de sus eventos
- Tickets vendidos
- Ingresos generados
- % Ocupación con barra visual

### 5. TODO Claro para Cortesías 📝
- UI completamente diseñada
- Banner de TODO visible
- Descripción de endpoint requerido
- Toast explicativo al clickear

### 6. Tablas Responsive 📱
- Overflow horizontal en mobile
- Hover effects
- Código compacto (8 chars)
- Badges de estado con colores

---

## 📦 Dependencies Usadas

**Instaladas:**
- ✅ `zustand` - Toast state
- ✅ `date-fns` - Format fechas
- ✅ `@repo/shared/types` - Tipos

**NO agregadas:**
- ❌ UI libraries (Radix, Headless)
- ❌ Form libraries (React Hook Form, Formik)
- ❌ Toast libraries (React Hot Toast, Sonner)

---

## 🚧 TODOs Pendientes

### Cortesías (Productora)
```
[ ] Backend: POST /tickets/courtesy
    - Generar ticket con precio $0
    - Tipo "cortesía"
    - Asignar a email del destinatario

[ ] Frontend: Form modal
    - Email destinatario
    - Nombre destinatario
    - Cantidad
    - Notas opcionales

[ ] Email: Enviar ticket
    - Plantilla email con QR
    - Link de descarga
```

### Tandas (Productora)
```
[ ] Backend: CRUD de tandas
    - POST /events/:id/tandas
    - GET /events/:id/tandas
    - PUT /tandas/:id
    - DELETE /tandas/:id

[ ] Frontend: Gestión de tandas
    - Crear tanda (horario, precio)
    - Listar tandas del evento
    - Editar/eliminar tanda
```

### Usuarios (Admin)
```
[ ] Backend: Ya existe en seed
    - GET /users (admin only)
    - PUT /users/:id (activar/desactivar)

[ ] Frontend: /admin/usuarios
    - Lista usuarios
    - Activar/desactivar
    - Cambiar rol
```

---

## ✅ Status

**Funcionalidad:**
- ✅ Admin lista eventos
- ✅ Admin filtra por estado
- ✅ Admin aprobar/pausar/cancelar
- ✅ Admin ver tickets
- ✅ Admin revocar ticket
- ✅ Productora listar eventos propios
- ✅ Productora crear evento
- ✅ Productora ver detalle + tickets
- ✅ Productora stats en tiempo real
- ✅ Cortesías UI ready (TODO backend)
- ✅ Toasts en todas las acciones
- ✅ Guards por rol
- ✅ Loading states
- ✅ Empty states

**Linting:**
- ✅ Sin errores

---

**Paneles conectados al API real y funcionando!** 🎉  
Guards por rol + feedback con toasts implementados! 🚀
