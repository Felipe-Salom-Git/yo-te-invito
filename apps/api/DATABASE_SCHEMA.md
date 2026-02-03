# 🗄️ Yo Te Invito - Database Schema V0

## 📊 Diagrama de Entidades

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER MANAGEMENT                         │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┐
│   User       │
├──────────────┤
│ id           │──┐
│ email*       │  │
│ password     │  │
│ firstName    │  │
│ lastName     │  │
│ dni*         │  │
│ phone        │  │
│ role         │  │ (ADMIN, PRODUCTORA, RRPP, SCANNER, USER)
│ isActive     │  │
│ lastLogin    │  │
└──────────────┘  │
                  │
┌─────────────────────────────────────────────────────────────────┐
│                        EVENTS & TICKETS                         │
└─────────────────────────────────────────────────────────────────┘
                  │
                  │ createdBy
                  ├─────────────────────────┐
                  │                         │
                  ▼                         ▼
        ┌──────────────┐          ┌──────────────┐
        │   Event      │          │  AuditLog    │
        ├──────────────┤          ├──────────────┤
        │ id           │──┐       │ id           │
        │ name         │  │       │ userId       │
        │ description  │  │       │ action       │
        │ venue        │  │       │ entity       │
        │ address      │  │       │ entityId     │
        │ city         │  │       │ oldValue     │
        │ startDate    │  │       │ newValue     │
        │ endDate      │  │       │ reason       │
        │ capacity     │  │       └──────────────┘
        │ isActive     │  │
        │ isPublished  │  │
        └──────────────┘  │
                          │
                          │ event
                          ├──────────┬──────────────────────┐
                          │          │                      │
                          ▼          ▼                      ▼
                ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
                │   Tanda      │  │  ScanLog     │  │ LedgerEntry  │
                ├──────────────┤  ├──────────────┤  ├──────────────┤
                │ id           │  │ id           │  │ id           │
                │ eventId      │  │ ticketId     │  │ eventId      │
                │ name         │  │ eventId      │  │ ticketId     │
                │ price        │  │ scannerId    │  │ entryType    │
                │ capacity     │  │ scanResult   │  │ previousHash │
                │ available    │  │ location     │  │ currentHash  │
                │ saleStart    │  │ deviceInfo   │  │ data         │
                │ saleEnd      │  │ scannedAt    │  │ signature    │
                │ isActive     │  └──────────────┘  │ verified     │
                └──────────────┘                    └──────────────┘
                        │
                        │ tanda
                        ▼
              ┌──────────────┐
              │   Ticket     │◄──────────────────┐
              ├──────────────┤                   │
              │ id           │                   │
              │ eventId      │                   │
              │ tandaId      │                   │
              │ orderId      │                   │
              │ ownerId      │                   │
              │ code*        │                   │
              │ qrData*      │                   │
              │ status       │ (EMITIDO, ACTIVO, │
              │ price        │  EN_VALIDACION,   │
              │ holderName   │  VALIDADO,        │
              │ holderDni    │  BLOQUEADO,       │
              │ holderEmail  │  ANULADO,         │
              │ validatedAt  │  REVOCADO)        │
              │ validatedBy  │                   │
              └──────────────┘                   │
                      │                          │
                      │ ticket (1:1)             │
                      ▼                          │
            ┌──────────────────┐                 │
            │ ResaleListing    │                 │
            ├──────────────────┤                 │
            │ id               │                 │
            │ ticketId*        │                 │
            │ sellerId         │                 │
            │ buyerId          │                 │
            │ price            │                 │
            │ status           │ (AVAILABLE,     │
            │ listedAt         │  SOLD,          │
            │ soldAt           │  CANCELLED,     │
            │ expiresAt        │  EXPIRED)       │
            └──────────────────┘                 │
                                                 │
┌─────────────────────────────────────────────────────────────────┐
│                      ORDERS & PAYMENTS                          │
└─────────────────────────────────────────────────────────────────┘
                                                 │
        ┌──────────────┐                        │
        │   Order      │────────────────────────┘
        ├──────────────┤        tickets[]
        │ id           │
        │ userId       │
        │ orderNumber* │
        │ status       │ (PENDING, CONFIRMED, CANCELLED, EXPIRED)
        │ subtotal     │
        │ fees         │
        │ total        │
        │ expiresAt    │
        └──────────────┘
              │ │
              │ └───────────────────┐
              │                     │
              ▼ (1:1)               ▼ (1:1)
    ┌──────────────┐      ┌──────────────┐
    │   Payment    │      │  StockHold   │
    ├──────────────┤      ├──────────────┤
    │ id           │      │ id           │
    │ orderId*     │      │ orderId*     │
    │ paymentMethod│      │ eventId      │
    │ externalId   │      │ tandaId      │
    │ status       │      │ quantity     │
    │ amount       │      │ expiresAt    │
    │ payerEmail   │      │ released     │
    │ payerName    │      └──────────────┘
    │ payerDni     │
    │ paidAt       │
    └──────────────┘

Legend:
  * = Unique field
  │ = One-to-Many relationship
  ▼ = Foreign Key
```

## 🏗️ Entidades Detalladas

### 1. User - Gestión de Usuarios

**Roles disponibles:**
- `ADMIN` - Administrador del sistema
- `PRODUCTORA` - Productora de eventos
- `RRPP` - Relaciones públicas (puede gestionar invitaciones)
- `SCANNER` - Personal de puerta (escanea tickets)
- `USER` - Usuario final (compra tickets)

**Campos únicos:**
- `email` - Para login
- `dni` - Identificación única

**Índices:**
- email, dni, role (optimización de búsquedas)

---

### 2. Event - Eventos

Representa un evento que puede tener múltiples tandas de tickets.

**Estados:**
- `isActive` - Si el evento está activo
- `isPublished` - Si es visible públicamente

**Relaciones:**
- Creado por un User (PRODUCTORA o ADMIN)
- Tiene múltiples Tanda
- Tiene múltiples Ticket
- Genera ScanLog
- Genera LedgerEntry

---

### 3. Tanda - Categorías de Tickets

Representa una categoría de tickets dentro de un evento (ej: Preventa, General, VIP).

**Características:**
- Control de capacidad y disponibilidad
- Ventana de venta (saleStart - saleEnd)
- Precio específico por tanda
- Orden de visualización

**Lógica de negocio:**
- `available` se actualiza al vender tickets
- Se bloquea al crear StockHold
- Se valida contra `capacity`

---

### 4. Ticket - Tickets Individuales

**Estados del Ciclo de Vida:**
1. `EMITIDO` - Ticket emitido pero no pagado
2. `ACTIVO` - Ticket pagado y válido para usar
3. `EN_VALIDACION` - En proceso de validación en puerta
4. `VALIDADO` - Ya fue usado (no se puede reusar)
5. `BLOQUEADO` - Bloqueado temporalmente (sospecha de fraude)
6. `ANULADO` - Anulado por el usuario
7. `REVOCADO` - Revocado por administrador

**Campos importantes:**
- `code` - Código único visible (ej: TKT-ABC-123)
- `qrData` - Data encriptada para el QR
- `holderName/Dni/Email` - Info de quien asiste
- `isTransferable` - Si se puede transferir/revender

---

### 5. Order - Órdenes de Compra

**Estados:**
- `PENDING` - Esperando pago
- `CONFIRMED` - Pago confirmado
- `CANCELLED` - Cancelada por usuario/sistema
- `EXPIRED` - Expiró el tiempo de pago

**Lógica:**
- Al crear: genera StockHold (15 min)
- Al confirmar pago: tickets pasan a ACTIVO
- Al expirar: libera StockHold

---

### 6. Payment - Pagos

**Estados:**
- `PENDING` - Pendiente de confirmación
- `APPROVED` - Aprobado
- `FAILED` - Fallido

**Integraciones:**
- `paymentMethod` - "mercadopago", "getnet", etc.
- `externalId` - ID del gateway de pago
- `metadata` - Datos adicionales del gateway

---

### 7. StockHold - Bloqueo Temporal de Stock

Bloquea tickets durante el proceso de compra (15 minutos por defecto).

**Flujo:**
1. Usuario inicia compra → StockHold creado
2. Usuario paga → StockHold marcado como usado
3. Timeout → StockHold liberado, stock vuelve a disponible

**Campos:**
- `expiresAt` - Cuándo expira el bloqueo
- `released` - Si ya fue liberado

---

### 8. ScanLog - Registro de Escaneos

Cada vez que se escanea un ticket en puerta, se registra.

**Resultados posibles:**
- `"success"` - Ticket válido
- `"already_used"` - Ya fue validado
- `"invalid"` - Ticket inválido
- `"blocked"` - Ticket bloqueado
- `"expired"` - Evento ya pasó

**Datos capturados:**
- Scanner (User)
- Timestamp exacto
- Ubicación (puerta/entrada)
- Device info

---

### 9. ResaleListing - Mercado de Reventa

**Estados:**
- `AVAILABLE` - Disponible para compra
- `SOLD` - Ya vendido
- `CANCELLED` - Cancelado por vendedor
- `EXPIRED` - Expiró el listado

**Restricciones:**
- 1 ticket = 1 listing máximo (relación 1:1)
- Solo tickets con `isTransferable: true`
- Ticket debe estar en estado ACTIVO

---

### 10. AuditLog - Auditoría

Registra todas las acciones administrativas importantes.

**Ejemplos de acciones:**
- `"ticket_revoked"` - Admin revocó un ticket
- `"event_created"` - Se creó un evento
- `"user_blocked"` - Se bloqueó un usuario
- `"ticket_transferred"` - Se transfirió un ticket

**Datos registrados:**
- Usuario que realizó la acción
- Entidad afectada
- Estado anterior y nuevo
- Razón/motivo
- IP y User-Agent

---

### 11. LedgerEntry - Cadena de Trazabilidad

Implementa una blockchain interna para trazabilidad inmutable.

**Características:**
- Cada entrada tiene hash del registro anterior
- Forma una cadena de bloques
- Verifica integridad de datos
- Opcional: firma digital

**Tipos de entrada:**
- `"ticket_created"` - Ticket emitido
- `"ticket_validated"` - Ticket validado
- `"ticket_transferred"` - Ticket transferido
- `"ticket_revoked"` - Ticket revocado

## 📝 Índices y Performance

### Índices por Uso

**Búsquedas frecuentes:**
- User: `email`, `dni`, `role`
- Event: `eventId`, `startDate`, `city`, `isActive`, `isPublished`
- Ticket: `code`, `status`, `eventId`, `ownerId`, `holderDni`
- Order: `orderNumber`, `status`, `userId`

**Auditoría:**
- Todas las tablas: `createdAt`
- ScanLog: `scannedAt`, `scanResult`
- AuditLog: `action`, `entity`, `entityId`

**Integridad:**
- StockHold: `expiresAt`, `released`
- ResaleListing: `status`, `listedAt`
- LedgerEntry: `currentHash`

## 🔗 Relaciones Cascade

**Al eliminar Event:**
- ✅ Elimina todos los Tanda
- ✅ Elimina todos los Ticket
- ✅ Elimina todos los ScanLog
- ✅ Elimina todos los LedgerEntry

**Al eliminar Order:**
- ✅ Elimina Payment
- ✅ Elimina StockHold
- ⚠️ NO elimina Ticket (se mantienen)

**Al eliminar Ticket:**
- ✅ Elimina ResaleListing
- ✅ Elimina ScanLog
- ⚠️ NO elimina LedgerEntry (trazabilidad)

## 🔐 Seguridad

### Datos Sensibles
- ✅ Passwords hasheadas con bcrypt
- ✅ DNI indexado pero protegido
- ✅ QR data encriptada
- ✅ Payment metadata en JSON

### Auditoría
- ✅ Todas las acciones admin registradas
- ✅ Timestamp en todas las entidades
- ✅ IP y User-Agent capturados
- ✅ Ledger inmutable

## 📊 Estadísticas del Schema

- **11 Entidades** (tablas)
- **5 Enums** (tipos)
- **7 Estados de Ticket**
- **4 Estados de Order**
- **3 Estados de Payment**
- **4 Estados de ResaleListing**
- **5 Roles de Usuario**

## 🎯 Casos de Uso Comunes

### 1. Compra de Tickets

```
User → Order (PENDING) → StockHold (15 min)
     ↓
   Payment (PENDING)
     ↓
   Payment (APPROVED)
     ↓
   Order (CONFIRMED) + Ticket (ACTIVO)
     ↓
   StockHold (released)
```

### 2. Validación en Puerta

```
Scanner → Lee QR → Ticket
                    ↓
                  Valida estado (ACTIVO?)
                    ↓
                  Crea ScanLog
                    ↓
                  Actualiza Ticket (VALIDADO)
                    ↓
                  Crea LedgerEntry
```

### 3. Reventa

```
User (seller) → ResaleListing (AVAILABLE)
                      ↓
              User (buyer) compra
                      ↓
              ResaleListing (SOLD)
                      ↓
              Ticket: ownerId actualizado
                      ↓
              LedgerEntry creado
```

## 🚀 Optimizaciones Implementadas

1. **Índices compuestos** en queries frecuentes
2. **Cascade deletes** para integridad referencial
3. **Soft deletes** con `isActive` donde aplica
4. **Timestamps automáticos** (createdAt, updatedAt)
5. **Unique constraints** en códigos y emails
6. **JSON fields** para flexibilidad (metadata)
7. **Decimal precision** para montos (10,2)

---

**Schema Version:** V0 - Initial Implementation
**Last Updated:** 2026-02-03
**Database:** PostgreSQL
**ORM:** Prisma 6.2.0
