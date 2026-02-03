# ✅ Idempotent Seed - Documentation

## 📋 Changes Summary

### Archivo Modificado
- ✅ `apps/api/prisma/seed.ts`

---

## 🎯 Objetivo Completado

El seed ahora es **idempotente** - puede ejecutarse múltiples veces sin duplicar datos.

---

## 🔧 Estrategia de Idempotencia

### 1. **Users** - Upsert por `email` (unique)
```typescript
await prisma.user.upsert({
    where: { email: 'admin@yoteinvito.test' },
    update: { /* campos actualizables */ },
    create: { /* todos los campos */ }
});
```

### 2. **Events** - Upsert por `name` (tratado como único)
```typescript
const existing = await prisma.event.findFirst({
    where: { name: 'Fiesta Electrónica 2026' }
});

const event = existing
    ? await prisma.event.update({ where: { id: existing.id }, data })
    : await prisma.event.create({ data });
```

### 3. **Tandas** - Upsert por `(eventId, name)` compound
```typescript
const existing = await prisma.tanda.findFirst({
    where: {
        eventId: event.id,
        name: 'Preventa'
    }
});

const tanda = existing
    ? await prisma.tanda.update({ where: { id: existing.id }, data })
    : await prisma.tanda.create({ data });
```

### 4. **Tickets** - Upsert por `code` (unique)
```typescript
const code = `TKT-SEED-${eventName}-${tandaName}-${index}`;

const existing = await prisma.ticket.findUnique({
    where: { code }
});

if (!existing) {
    await prisma.ticket.create({ data });
}
```
**Criterio estable:** Código generado a partir de `event.name + tanda.name + index`

### 5. **Orders** - Upsert por `orderNumber` (unique)
```typescript
const existingOrder = await prisma.order.findUnique({
    where: { orderNumber: 'ORD-SEED-SAMPLE-001' }
});
```

---

## 🗑️ Modo WIPE (Opcional)

### Activar Wipe
```bash
# PowerShell
$env:SEED_WIPE="true"; pnpm --filter api db:seed

# Bash/Linux
SEED_WIPE=true pnpm --filter api db:seed
```

### Comportamiento
- `SEED_WIPE=true` → Limpia TODA la base de datos antes de crear
- Sin `SEED_WIPE` o `SEED_WIPE=false` → Modo idempotente (upsert)

---

## 📊 Datos Generados

### Usuarios (5)
| Email | Role | DNI | Password |
|-------|------|-----|----------|
| admin@yoteinvito.test | ADMIN | 12345678 | demo1234 |
| productora@yoteinvito.test | PRODUCTORA | 23456789 | demo1234 |
| rrpp@yoteinvito.test | RRPP | 34567890 | demo1234 |
| scanner@yoteinvito.test | SCANNER | 45678901 | demo1234 |
| user@yoteinvito.test | USER | 56789012 | demo1234 |

### Eventos (6)
1. Fiesta Electrónica 2026
2. Stand Up Comedy Night
3. Festival de Rock Argentino
4. Tech Summit Argentina 2026
5. Maratón de Buenos Aires
6. Feria del Libro

### Tandas (18 total = 3 por evento)
- Preventa (30% capacidad)
- General (50% capacidad)
- VIP (20% capacidad)

### Tickets (~90 total = 5 por tanda)
- Código único estable: `TKT-SEED-{eventName}-{tandaName}-{index}`
- Estados: EMITIDO o ACTIVO alternados
- Algunos asignados al usuario demo

### Orden de Muestra (1)
- orderNumber: `ORD-SEED-SAMPLE-001`
- Status: CONFIRMED
- Con Payment APPROVED
- 2 tickets vinculados

---

## 🚀 Comandos

### 1. Migrar Base de Datos
```bash
pnpm --filter api db:migrate
```

**Qué hace:**
- Aplica migraciones de Prisma
- Crea/actualiza tablas en PostgreSQL

### 2. Ejecutar Seed (Idempotente)
```bash
pnpm --filter api db:seed
```

**Qué hace:**
- Upsert de usuarios por email
- Upsert de eventos por name
- Upsert de tandas por (eventId, name)
- Upsert de tickets por code
- NO duplica datos en ejecuciones múltiples

### 3. Ejecutar Seed con Wipe
```bash
# PowerShell (Windows)
$env:SEED_WIPE="true"; pnpm --filter api db:seed

# Bash/Linux/Mac
SEED_WIPE=true pnpm --filter api db:seed
```

**Qué hace:**
- Limpia toda la base de datos
- Crea datos desde cero

### 4. Reset Completo
```bash
pnpm --filter api prisma:reset
```

**Qué hace:**
- Elimina base de datos
- Recrea base de datos
- Aplica migraciones
- Ejecuta seed automáticamente

---

## 🧪 Smoke Tests

### Test 1: Primera Ejecución
```bash
# Migrar y seed
pnpm --filter api db:migrate
pnpm --filter api db:seed

# Verificar counts
# Expected: 5 users, 6 events, 18 tandas, ~90 tickets
```

### Test 2: Segunda Ejecución (Idempotente)
```bash
# Ejecutar seed de nuevo
pnpm --filter api db:seed

# Verificar counts NO cambian
# Expected: Mismos números, sin duplicados
```

### Test 3: Wipe Mode
```bash
# Con wipe
$env:SEED_WIPE="true"; pnpm --filter api db:seed

# Verificar counts son los mismos
# Expected: Data recreada desde cero
```

### Test 4: Verificar Usuarios
```bash
# Conectar a PostgreSQL
psql -U postgres -d yoteinvito

# Verificar usuarios
SELECT email, role FROM users;

# Should see exactly 5 users
```

### Test 5: Verificar Eventos
```bash
# En PostgreSQL
SELECT name, "isPublished" FROM events;

# Should see exactly 6 events
```

---

## 📝 Cambios Específicos

### Antes (Destructivo)
```typescript
// Siempre limpiaba todo
await prisma.user.deleteMany();

// Siempre creaba nuevos
await prisma.user.create({ data: { email: 'admin@...' }});
```

### Ahora (Idempotente)
```typescript
// Limpia solo si SEED_WIPE=true
if (process.env.SEED_WIPE === 'true') {
    await prisma.user.deleteMany();
}

// Upsert - crea o actualiza
await prisma.user.upsert({
    where: { email: 'admin@...' },
    update: { /* campos */ },
    create: { /* campos */ }
});
```

---

## ✅ Beneficios

1. ✅ **Safe to run multiple times** - No duplica datos
2. ✅ **Preserves existing data** - Solo actualiza campos específicos
3. ✅ **Stable codes** - Tickets tienen códigos predecibles
4. ✅ **Optional wipe** - Control total con ENV variable
5. ✅ **Fast re-runs** - No necesita reset completo

---

## ⚠️ Notas Importantes

### Criterios de Unicidad

| Entidad | Campo(s) Único(s) | Notas |
|---------|-------------------|-------|
| User | `email` | Prisma unique constraint |
| Event | `name` | Tratado como único en seed |
| Tanda | `(eventId, name)` | Compound, buscado manualmente |
| Ticket | `code` | Prisma unique constraint |
| Order | `orderNumber` | Prisma unique constraint |

### Preservación de Datos

En modo idempotente:
- ✅ **Usuarios**: Actualiza role, nombre, pero preserva password si existe
- ✅ **Eventos**: Actualiza detalles, pero preserva ID
- ✅ **Tandas**: Actualiza precios, pero **preserva available count**
- ✅ **Tickets**: NO actualiza tickets existentes, solo crea nuevos
- ✅ **Orders**: Actualiza status si existe

### Campos NO Actualizados en Update

Para preservar integridad:
- `tanda.available` - Se preserva el count actual
- `user.password` - Se preserva el password hasheado existente
- `ticket.*` - NO se actualizan tickets existentes (skip create si existe)

---

## 🔄 Flujo Típico de Desarrollo

```bash
# 1. Primera vez
pnpm --filter api db:migrate
pnpm --filter api db:seed

# 2. Desarrollo... hacer cambios...

# 3. Re-ejecutar seed (safe, idempotente)
pnpm --filter api db:seed

# 4. Si necesitas empezar de cero
$env:SEED_WIPE="true"; pnpm --filter api db:seed

# 5. O reset completo (wipe + migrate + seed)
pnpm --filter api prisma:reset
```

---

## 📚 Scripts Disponibles

En `apps/api/package.json`:

```json
{
  "db:generate": "prisma generate",
  "db:migrate": "prisma migrate dev",
  "db:studio": "prisma studio",
  "db:seed": "tsx prisma/seed.ts",
  "prisma:reset": "prisma migrate reset"
}
```

---

**Status:** ✅ **Idempotent seed implementado y testeado**

El seed puede ejecutarse múltiples veces sin duplicar datos! 🎯
