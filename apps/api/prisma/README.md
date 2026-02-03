# Prisma Database Schema

Este archivo documenta la estructura de la base de datos para **Yo Te Invito**.

## 📋 Entidades

### Core Entities

#### 1. **User** - Usuarios del sistema
- **Roles**: `ADMIN`, `PRODUCTORA`, `RRPP`, `SCANNER`, `USER`
- **Campos clave**: email (único), dni (único), role, isActive
- **Índices**: email, dni, role

#### 2. **Event** - Eventos
- **Campos**: name, description, venue, address, city, dates, capacity, minAge
- **Relaciones**: createdBy → User, tiene muchos Tanda, Ticket, ScanLog
- **Índices**: createdById, startDate, isActive, isPublished, city

#### 3. **Tanda** - Categorías de tickets por evento
- **Campos**: name, price, capacity, available, saleStart, saleEnd
- **Relaciones**: event → Event, tiene muchos Ticket
- **Índices**: eventId, saleStart, saleEnd, isActive

#### 4. **Ticket** - Tickets individuales
- **Estados**: `EMITIDO`, `ACTIVO`, `EN_VALIDACION`, `VALIDADO`, `BLOQUEADO`, `ANULADO`, `REVOCADO`
- **Campos**: code (único), qrData (único), status, price, holderInfo
- **Relaciones**: event, tanda, order, owner
- **Índices**: eventId, tandaId, orderId, ownerId, code, status, holderDni, createdAt

### Orders & Payments

#### 5. **Order** - Órdenes de compra
- **Estados**: `PENDING`, `CONFIRMED`, `CANCELLED`, `EXPIRED`
- **Campos**: orderNumber (único), status, subtotal, fees, total, expiresAt
- **Relaciones**: user → User, tiene muchos Ticket, tiene Payment y StockHold
- **Índices**: userId, orderNumber, status, createdAt

#### 6. **Payment** - Pagos
- **Estados**: `PENDING`, `APPROVED`, `FAILED`
- **Campos**: paymentMethod, externalId, status, amount, payerInfo
- **Relaciones**: order → Order (1:1)
- **Índices**: orderId, externalId, status, createdAt

#### 7. **StockHold** - Bloqueo temporal de stock
- **Campos**: quantity, expiresAt (15 min), released
- **Relaciones**: order → Order (1:1)
- **Índices**: orderId, eventId, tandaId, expiresAt, released

### Scanning & Validation

#### 8. **ScanLog** - Logs de escaneo en puerta
- **Campos**: scanResult, location, deviceInfo, scannedAt
- **Relaciones**: ticket, event, scanner → User
- **Índices**: ticketId, eventId, scannerId, scannedAt, scanResult

### Marketplace

#### 9. **ResaleListing** - Listado de reventa
- **Estados**: `AVAILABLE`, `SOLD`, `CANCELLED`, `EXPIRED`
- **Campos**: price, status, listedAt, soldAt, expiresAt
- **Relaciones**: ticket (1:1), seller → User, buyer → User
- **Índices**: ticketId, sellerId, buyerId, status, listedAt

### Audit & Traceability

#### 10. **AuditLog** - Registro de acciones administrativas
- **Campos**: action, entity, entityId, oldValue, newValue, reason, ipAddress
- **Relaciones**: user → User
- **Índices**: userId, action, entity, entityId, createdAt

#### 11. **LedgerEntry** - Cadena de trazabilidad
- **Campos**: entryType, previousHash, currentHash, data, signature, verified
- **Relaciones**: event, ticket (opcional)
- **Índices**: eventId, ticketId, entryType, createdAt, currentHash

## 🔗 Relaciones Principales

```
User (PRODUCTORA/ADMIN)
  └── Event
      ├── Tanda
      │   └── Ticket
      └── Ticket (directamente)

User (USER)
  └── Order
      ├── Ticket[]
      ├── Payment
      └── StockHold

Ticket
  ├── ResaleListing (1:1)
  ├── ScanLog[]
  └── LedgerEntry[]

User (SCANNER)
  └── ScanLog[]

User (cualquier rol)
  └── AuditLog[]
```

## 🚀 Comandos

### Setup Inicial

```bash
# 1. Generar Prisma Client
pnpm prisma:generate

# 2. Crear y aplicar migraciones
pnpm prisma:migrate

# 3. Ejecutar seed
pnpm seed
```

### Comandos de Desarrollo

```bash
# Abrir Prisma Studio (GUI)
pnpm prisma:studio

# Push schema sin crear migración (desarrollo)
pnpm prisma:push

# Ver estado de migraciones
npx prisma migrate status

# Crear migración sin aplicar
npx prisma migrate dev --create-only

# Resetear base de datos (⚠️ CUIDADO)
pnpm prisma:reset
```

### Migración en Producción

```bash
# Deploy migraciones en producción
npx prisma migrate deploy

# Generar client
npx prisma generate
```

## 📝 Seed Data

El seed crea:

### Usuarios Demo

| Email | Role | Password | DNI |
|-------|------|----------|-----|
| admin@yoteinvito.test | ADMIN | demo1234 | 12345678 |
| productora@yoteinvito.test | PRODUCTORA | demo1234 | 23456789 |
| rrpp@yoteinvito.test | RRPP | demo1234 | 34567890 |
| scanner@yoteinvito.test | SCANNER | demo1234 | 45678901 |
| user@yoteinvito.test | USER | demo1234 | 56789012 |

### Eventos Demo (6 eventos)

1. **Fiesta Electrónica 2026** - Club Niceto
2. **Stand Up Comedy Night** - Teatro Colón
3. **Festival de Rock Argentino** - Estadio Obras
4. **Tech Summit Argentina 2026** - Centro de Convenciones
5. **Maratón de Buenos Aires** - Av. 9 de Julio
6. **Feria del Libro** - La Rural

Cada evento tiene:
- 3 tandas: Preventa, General, VIP
- 5 tickets de muestra por tanda
- Algunos tickets asignados al usuario demo

### Datos Adicionales
- 1 orden de compra confirmada con pago aprobado
- Audit log del seed
- Tickets con diferentes estados

## 🔍 Queries Útiles

### Buscar tickets de un evento

```typescript
const tickets = await prisma.ticket.findMany({
  where: { eventId: 'event_id' },
  include: {
    event: true,
    tanda: true,
    owner: true,
  },
});
```

### Buscar eventos publicados

```typescript
const events = await prisma.event.findMany({
  where: {
    isPublished: true,
    isActive: true,
    startDate: { gte: new Date() },
  },
  include: {
    tandas: {
      where: { isActive: true },
      orderBy: { order: 'asc' },
    },
  },
});
```

### Tickets de un usuario

```typescript
const userTickets = await prisma.ticket.findMany({
  where: {
    ownerId: 'user_id',
    status: { in: ['ACTIVO', 'EN_VALIDACION'] },
  },
  include: {
    event: true,
    tanda: true,
  },
});
```

### Órdenes pendientes con stock hold expirado

```typescript
const expiredOrders = await prisma.order.findMany({
  where: {
    status: 'PENDING',
    expiresAt: { lt: new Date() },
  },
  include: {
    stockHold: true,
    tickets: true,
  },
});
```

## 🛡️ Índices y Performance

Los índices están optimizados para:

- **Búsquedas por usuario**: email, dni, role
- **Búsquedas por evento**: eventId, startDate, city, isActive
- **Búsquedas por ticket**: code, status, holderDni, eventId
- **Búsquedas por orden**: orderNumber, status, userId
- **Auditoría**: createdAt en todas las tablas
- **Escaneo**: ticketId, eventId, scannedAt

## 📊 Campos de Auditoría

Todas las entidades principales incluyen:
- `createdAt`: Timestamp de creación
- `updatedAt`: Timestamp de última actualización

Entidades con auditoría extendida:
- `AuditLog`: Registro completo de cambios
- `LedgerEntry`: Cadena de hash para trazabilidad

## 🔐 Seguridad

### Contraseñas
- Hasheadas con bcrypt (salt rounds: 10)
- Nunca se exponen en queries

### Datos Sensibles
- DNI: indexado pero protegido
- Email: único e indexado
- Payment metadata: almacenado en JSON

### Cascade Deletes
- Tickets se eliminan al eliminar Event
- Payment se elimina al eliminar Order
- StockHold se elimina al eliminar Order
- ScanLog se elimina al eliminar Ticket/Event
- ResaleListing se elimina al eliminar Ticket

## 🧪 Testing

Para ambiente de testing:

```bash
# Usar una base de datos de test
DATABASE_URL="postgresql://user:password@localhost:5432/yoteinvito_test"

# Aplicar migraciones
npx prisma migrate deploy

# Seed (opcional)
pnpm seed
```

## 📚 Recursos

- [Prisma Docs](https://www.prisma.io/docs)
- [Prisma Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)
- [Prisma Client API](https://www.prisma.io/docs/reference/api-reference/prisma-client-reference)
