# ✅ Scanner PWA - Modo OFFLINE Completo

## 📁 Archivos Creados/Modificados

### Core Offline
1. ✅ `lib/offline-db.ts` - IndexedDB utilities (idb)
2. ✅ `lib/offline-sync.ts` - Sync logic + auto-sync
3. ✅ `lib/scanner-store.ts` - Updated con offline state

### Pages
4. ✅ `app/scanner/page.tsx` - Updated con offline support
5. ✅ `app/scanner/pendientes/page.tsx` - Lista validaciones pendientes
6. ✅ `app/scanner/conflictos/page.tsx` - Lista conflictos

**Total:** 6 archivos modificados/creados

---

## 🎯 Funcionalidades OFFLINE

### 1. Descargar Dataset Autorizado ✅

**Botón:** "⬇️ Descargar Dataset (para offline)"

**Proceso:**
1. Usuario selecciona evento
2. Click "Descargar Dataset"
3. GET `/scanner/search?eventId=X` (todos los tickets del evento)
4. Guarda en IndexedDB:
   - Store: `tickets` (por ticket)
   - Store: `metadata` (info descarga)
5. Feedback: "✓ Dataset descargado: N tickets"

**Dataset incluye:**
- ID, código, comprador (nombre, DNI, email)
- Estado actual (ACTIVO, VALIDADO, etc.)
- Precio, eventId
- Timestamp de descarga

**Actualizar Dataset:**
- Botón 🔄 al lado de "✓ Dataset descargado"
- Borra y re-descarga tickets actualizados

---

### 2. Validación Offline ✅

**Trigger:** Sin internet + dataset descargado

**Flujo:**
```
1. Usuario escanea QR/ticket
2. Check: isOnline()
3. Si OFFLINE:
   a. Busca ticket en IndexedDB
   b. Valida:
      - Existe en dataset local?
      - Pertenece al evento seleccionado?
      - Estado == ACTIVO?
   c. Si válido:
      - Agregar a cola offline (validations store)
      - Actualizar status local → VALIDADO
      - Feedback: "✓ Ticket validado OFFLINE (en cola)"
   d. Si inválido:
      - Feedback: "✕ Ticket ya validado localmente"
                  "✕ Ticket REVOCADO"
                  "✕ No encontrado en dataset"
4. Si ONLINE:
   - Validación normal con API
```

**Cola Offline (IndexedDB):**
```typescript
{
  id: number (auto-increment),
  ticketId: string,
  eventId: string,
  validatedAt: number (timestamp),
  synced: boolean (false),
  syncedAt?: number,
  conflict?: boolean,
  conflictReason?: string,
  location?: string
}
```

---

### 3. Sincronización Automática/Manual ✅

#### Auto-Sync
**Trigger:** Detector de conexión (window 'online' event)

**Proceso:**
```
1. Navegador detecta internet
2. Auto-ejecuta syncPendingValidations()
3. Log: "🌐 Back online - starting auto-sync..."
4. Procesa todas las pendientes
5. Log: "✅ Auto-sync complete"
```

**Setup:**
```typescript
setupAutoSync((result) => {
  console.log('Synced:', result.synced);
  console.log('Conflicts:', result.conflicts);
});
```

---

#### Manual Sync
**Botón:** "🔄 Sincronizar (N pendientes)"

**Visible:**
- Cuando hay validaciones pendientes
- Solo si está online

**Proceso:**
```
1. Click botón sync
2. Llama POST /scanner/sync
3. Payload:
   {
     validations: [
       {
         ticketId: "ticket-123",
         eventId: "event-1",
         validatedAt: 1706789123456,
         location?: "Puerta A"
       }
     ]
   }
4. Servidor responde:
   {
     success: true,
     data: {
       results: [
         {
           ticketId: "ticket-123",
           success: true,
           conflict: false
         }
       ]
     }
   }
5. Por cada resultado:
   - success=true → markValidationSynced()
   - conflict=true → markValidationConflict()
   - error → mantener en cola
```

---

#### Endpoint API (TODO si no existe)

**POST /scanner/sync**

**Request:**
```json
{
  "validations": [
    {
      "ticketId": "clnxxx...abc",
      "eventId": "clnyyy...def",
      "validatedAt": 1706789123456,
      "location": "Puerta A"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "ticketId": "clnxxx...abc",
        "success": true,
        "conflict": false,
        "message": "Ticket validado correctamente"
      },
      {
        "ticketId": "clnzzz...ghi",
        "success": false,
        "conflict": true,
        "message": "Ticket ya validado previamente"
      }
    ]
  }
}
```

**Lógica Backend:**
```
For each validation:
  1. Check ticket exists
  2. Check ticket status
  3. If status == VALIDADO:
     → conflict: true, "Ya validado"
  4. Else if status == ACTIVO:
     → Actualizar status → VALIDADO
     → Crear ScanLog
     → success: true
  5. Else:
     → success: false, "Estado inválido"
```

---

#### Fallback (si endpoint no existe)

Si POST /scanner/sync no está implementado, usa fallback:
```typescript
// Por cada validación pendiente:
POST /scanner/validate
{
  ticketId: "...",
  eventId: "..."
}

// Si ya validado → detectar por error message
if (error.includes("ya validado")) {
  → markValidationConflict()
}
```

**⚠️ Fallback es más lento** (1 request por ticket vs batch)

---

### 4. Detección de Conflictos ✅

**Conflicto:** Ticket validado offline que ya estaba validado en servidor

**Causas:**
- Otro scanner validó el ticket primero
- Dataset local desactualizado
- Doble escaneo (intento duplicado)

**Detección:**
```
1. Sync envía validaciones al servidor
2. Servidor responde: conflict: true
3. Frontend: markValidationConflict()
4. Ticket marcado con:
   - conflict: true
   - conflictReason: "mensaje del servidor"
```

**Estado Final:**
- Validación queda en IndexedDB con flag conflict
- NO se elimina (se mantiene para auditoría)
- Ticket local mantiene status original del servidor

---

### 5. Pantallas Nuevas ✅

#### Pendientes (`/scanner/pendientes`)

**Features:**
- Lista todas las validaciones en cola (synced: false)
- Muestra info del ticket (nombre, DNI, código)
- Timestamp de validación
- Botón "🔄 Sincronizar Todas"
- Warning si offline
- Empty state si no hay pendientes

**Stats:** Contador en pill del scanner main

---

#### Conflictos (`/scanner/conflictos`)

**Features:**
- Lista validaciones con conflict: true
- Muestra motivo del conflicto
- Info del ticket
- Timestamp validación + timestamp sync
- Info box explicando qué es un conflicto
- Tips de resolución
- Empty state si no hay conflictos

**Stats:** Contador en pill del scanner main

---

## 🗄️ IndexedDB Schema

### Database: `scanner-offline`

**Version:** 1

**Stores:**

#### 1. `tickets`
```typescript
{
  keyPath: 'id',
  value: {
    id: string,
    eventId: string,
    code: string,
    buyerFirstName: string,
    buyerLastName: string,
    buyerDni: string,
    buyerEmail: string,
    status: string,
    price: number,
    downloadedAt: number
  },
  indexes: {
    'by-event': eventId,
    'by-status': status
  }
}
```

#### 2. `validations`
```typescript
{
  keyPath: 'id',
  autoIncrement: true,
  value: {
    id?: number,
    ticketId: string,
    eventId: string,
    validatedAt: number,
    synced: boolean,
    syncedAt?: number,
    conflict?: boolean,
    conflictReason?: string,
    location?: string
  },
  indexes: {
    'by-synced': synced (0=pending, 1=synced),
    'by-event': eventId,
    'by-conflict': conflict (0=no, 1=yes)
  }
}
```

#### 3. `metadata`
```typescript
{
  keyPath: 'eventId',
  value: {
    eventId: string,
    downloadedAt: number,
    ticketCount: number
  }
}
```

---

## 🔄 Estados de Ticket

**Nunca indefinido:** Todo ticket siempre tiene estado claro.

### Estados Posibles:

**ACTIVO**
- Ticket listo para validar
- Puede ser validado online/offline

**VALIDADO**
- Ticket ya validado (online o offline)
- NO se puede validar dos veces

**EN_VALIDACION**
- Estado transitorio del servidor
- No usado en offline

**REVOCADO**
- Ticket cancelado por admin/productora
- NO se puede validar

**BLOQUEADO**
- Ticket bloqueado temporalmente
- NO se puede validar

**ANULADO**
- Ticket cancelado
- NO se puede validar

---

## 🚀 Flujos Completos

### Flujo 1: Preparar Offline

```
1. Login como scanner
2. Seleccionar evento
3. Click "⬇️ Descargar Dataset"
   → GET /scanner/search?eventId=X
   → Guarda en IndexedDB
4. Ver: "✓ Dataset descargado"
5. Desactivar internet (simulado)
6. Ver badge: "OFFLINE"
7. Listo para validar offline
```

---

### Flujo 2: Validar Offline

```
1. Scanner OFFLINE + dataset descargado
2. Escanear ticket ACTIVO
3. Validación local:
   → Busca en IndexedDB
   → Verifica estado
   → Agrega a cola
   → Actualiza status local
4. Feedback: "✓ VÁLIDO (Modo Offline)"
5. Contador incrementa
6. Aparece pill: "🕐 Pendientes: 1"
```

---

### Flujo 3: Sincronizar

```
Opción A: Auto-sync
1. Volver internet
2. Badge cambia: "ONLINE"
3. Auto-ejecuta sync
4. Log: "🌐 Back online..."
5. Sync completo automático

Opción B: Manual sync
1. Volver internet
2. Click "🔄 Sincronizar (N pendientes)"
3. POST /scanner/sync (batch)
4. Procesa resultados
5. Alert: "✓ Sync completo"
6. Pill: "🕐 Pendientes: 0"
```

---

### Flujo 4: Detectar Conflicto

```
1. Validar ticket offline
2. Sync al servidor
3. Servidor responde: conflict=true
   (ticket ya validado por otro scanner)
4. Frontend: markValidationConflict()
5. Pill: "⚠️ Conflictos: 1"
6. Click pill → Ver /scanner/conflictos
7. Ver motivo: "Ticket ya validado en servidor"
8. Acción: Informar a comprador
```

---

## 🧪 Testing Offline

### Test 1: Descargar Dataset

```
1. Login scanner
2. Seleccionar evento con tickets
3. Click "Descargar Dataset"

Expected:
✓ Loading "Descargando..."
✓ Alert: "✓ Dataset descargado: N tickets"
✓ Botón cambia a "✓ Dataset descargado"
✓ Botón 🔄 aparece al lado
```

---

### Test 2: Validar Offline

```
1. Dataset descargado
2. DevTools → Network → Offline
3. Badge muestra "OFFLINE"
4. Escanear ticket activo
5. Click "Validar"

Expected:
✓ Box verde "✓ VÁLIDO"
✓ Mensaje: "(Modo Offline)"
✓ Muestra nombre + DNI
✓ Pill: "🕐 Pendientes: 1"
```

---

### Test 3: Validar Mismo Ticket Offline

```
1. Validar ticket (success)
2. Validar mismo ticket nuevamente

Expected:
✕ Box rojo "✕ INVÁLIDO"
✕ Mensaje: "Ticket ya validado localmente"
```

---

### Test 4: Auto-Sync

```
1. Tickets validados offline (N pendientes)
2. DevTools → Network → Online
3. Wait 1-2 segundos

Expected:
✓ Badge "ONLINE"
✓ Console: "🌐 Back online..."
✓ Console: "✅ Auto-sync complete"
✓ Pill: "🕐 Pendientes: 0"
```

---

### Test 5: Manual Sync

```
1. Tickets pendientes + online
2. Click "🔄 Sincronizar (N pendientes)"

Expected:
✓ Loading "Sincronizando..."
✓ Alert: "✓ Sync completo: X sincronizados"
✓ Pill pendientes = 0
```

---

### Test 6: Pantalla Pendientes

```
1. Validar tickets offline
2. Click pill "🕐 Pendientes: N"
3. URL: /scanner/pendientes

Expected:
✓ Lista de N validaciones
✓ Cada una con nombre, DNI, timestamp
✓ Botón "Sincronizar Todas"
✓ Si offline → warning
```

---

### Test 7: Conflicto

```
Setup:
- Ticket T1 validado en servidor
- Dataset local desactualizado (T1 = ACTIVO)

1. Validar T1 offline
   → Success local
2. Sync

Expected:
✓ Alert: "Conflictos: 1"
✓ Pill: "⚠️ Conflictos: 1"
✓ Click pill → /scanner/conflictos
✓ Ver conflicto con motivo
```

---

### Test 8: Pantalla Conflictos

```
1. Con conflictos existentes
2. Click pill "⚠️ Conflictos: N"
3. URL: /scanner/conflictos

Expected:
✓ Lista de conflictos
✓ Border rojo en cards
✓ Motivo del conflicto visible
✓ Info box explicativo
✓ Tips de resolución
```

---

## 📊 Stats Tracking

**Pills en Scanner Main:**

```
🕐 Pendientes: N
⚠️ Conflictos: N
💾 Dataset: N tickets
```

**Queries IndexedDB:**
```typescript
getStats() → {
  pendingCount: from validations where synced=0
  conflictCount: from validations where conflict=1
  ticketsCount: total count in tickets store
}
```

**Actualiza en:**
- Mount scanner page
- Después de validar
- Después de sync
- Después de descargar dataset

---

## 🔧 Utilidades Principales

### `offline-db.ts`

```typescript
// Init
initDB()

// Download
downloadEventTickets(eventId, tickets[])

// Query
getTicketById(ticketId)
getEventTickets(eventId)
hasEventData(eventId)
getEventMetadata(eventId)

// Queue
addValidationToQueue(ticketId, eventId, location?)
getPendingValidations()
getConflictedValidations()

// Update
markValidationSynced(id)
markValidationConflict(id, reason)
updateTicketStatus(ticketId, status)

// Stats
getStats()

// Cleanup
clearAllData()
```

---

### `offline-sync.ts`

```typescript
// Check
isOnline()

// Sync
syncPendingValidations() → SyncResult

// Auto-sync
setupAutoSync(onComplete?)
```

---

## ⚠️ Limitaciones y Notas

### Dataset Must Be Fresh
- Dataset puede quedar desactualizado
- Si ticket revocado en servidor después de descargar → validación offline OK pero sync falla
- **Solución:** Re-descargar dataset periódicamente

### No Real-Time Updates
- Validaciones de otros scanners no aparecen hasta re-descargar dataset
- **Solución:** Sync frecuente + re-download antes de eventos

### Conflicts Are Normal
- No son errores, son situaciones esperadas
- Ocurren con múltiples scanners offline
- **Resolución:** Informar a comprador, queda registrado

### Sync Batch Endpoint
- POST /scanner/sync más eficiente que validar uno por uno
- **TODO:** Implementar en backend si no existe

---

## ✅ Status

**Completado:**
- ✅ IndexedDB con 3 stores (tickets, validations, metadata)
- ✅ Descargar dataset autorizado
- ✅ Validación offline contra dataset local
- ✅ Cola de validaciones offline
- ✅ Sync automático al volver online
- ✅ Sync manual con botón
- ✅ Detección de conflictos
- ✅ Pantalla Pendientes
- ✅ Pantalla Conflictos
- ✅ Pills con stats en tiempo real
- ✅ Ningún ticket en estado indefinido
- ✅ Badges ONLINE/OFFLINE

**TODO Backend:**
- [ ] Endpoint POST /scanner/sync (batch)
  - Recibir array de validaciones
  - Validar cada una
  - Detectar conflictos
  - Responder con results array

---

**Modo OFFLINE completo y funcional!** 🎉  
Dataset local + cola sync + conflictos manejados! 💾🔄