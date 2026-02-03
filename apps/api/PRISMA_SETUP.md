# 🗄️ Configuración de Prisma - Guía Completa

Esta guía te ayudará a configurar y ejecutar Prisma con PostgreSQL para el proyecto Yo Te Invito.

## 📋 Requisitos Previos

- PostgreSQL instalado y corriendo
- Node.js >= 18
- pnpm (o npm/yarn)

## 🚀 Setup Paso a Paso

### 1. Verificar PostgreSQL

Asegúrate de que PostgreSQL está corriendo:

```bash
# Windows (PowerShell)
Get-Service postgresql*

# O verifica la conexión
psql -U postgres -c "SELECT version();"
```

### 2. Crear Base de Datos

```sql
-- Conectarse a PostgreSQL
psql -U postgres

-- Crear base de datos
CREATE DATABASE yoteinvito;

-- Crear usuario (opcional)
CREATE USER yoteinvito_user WITH PASSWORD 'your_password';

-- Dar permisos
GRANT ALL PRIVILEGES ON DATABASE yoteinvito TO yoteinvito_user;

-- Salir
\q
```

### 3. Configurar Variables de Entorno

Edita el archivo `.env` en `apps/api/`:

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/yoteinvito?schema=public"

# Si creaste un usuario específico:
# DATABASE_URL="postgresql://yoteinvito_user:your_password@localhost:5432/yoteinvito?schema=public"
```

**Formato del DATABASE_URL:**
```
postgresql://[USER]:[PASSWORD]@[HOST]:[PORT]/[DATABASE]?schema=[SCHEMA]
```

### 4. Instalar Dependencias

```bash
cd apps/api
pnpm install
```

### 5. Generar Prisma Client

```bash
pnpm prisma:generate
```

Este comando:
- Lee el `schema.prisma`
- Genera el cliente TypeScript en `node_modules/@prisma/client`
- Crea tipos TypeScript para todas las entidades

### 6. Crear y Aplicar Migraciones

```bash
pnpm prisma:migrate
```

Durante la ejecución te pedirá un nombre para la migración. Ejemplo:
```
Enter a name for the new migration: » initial_schema
```

Este comando:
- Crea una nueva migración en `prisma/migrations/`
- Aplica la migración a la base de datos
- Actualiza el esquema de PostgreSQL

### 7. Ejecutar Seed

```bash
pnpm seed
```

Este comando:
- Limpia la base de datos (opcional, ver código)
- Crea 5 usuarios demo con diferentes roles
- Crea 6 eventos demo con tandas y tickets
- Crea una orden de ejemplo con pago

**Output esperado:**
```
🌱 Starting database seed...

🗑️  Cleaning existing data...
👥 Creating users...
✅ Created 5 users

🎉 Creating events...
✅ Created 6 events

🎫 Creating tandas...
✅ Created 18 tandas

📦 Creating sample orders and tickets...
✅ Created sample order with payment

📝 Creating audit logs...
✅ Created audit logs

==================================================
✅ SEED COMPLETED SUCCESSFULLY!

📊 Summary:
   - Users: 5
   - Events: 6
   - Tandas: 18
   - Tickets: 90
   - Orders: 1
==================================================

🔐 Demo Login Credentials:
   Email: admin@yoteinvito.test
   Email: productora@yoteinvito.test
   Email: rrpp@yoteinvito.test
   Email: scanner@yoteinvito.test
   Email: user@yoteinvito.test
   Password (all): demo1234
```

### 8. Verificar en Prisma Studio

```bash
pnpm prisma:studio
```

Esto abrirá una interfaz web en `http://localhost:5555` donde podrás:
- Ver todas las tablas
- Explorar datos
- Editar registros
- Ejecutar queries

## 📝 Comandos Útiles

### Comandos Básicos

```bash
# Generar Prisma Client
pnpm prisma:generate

# Crear y aplicar migración
pnpm prisma:migrate

# Abrir Prisma Studio
pnpm prisma:studio

# Ejecutar seed
pnpm seed

# Push schema sin crear migración (desarrollo)
pnpm prisma:push

# Resetear base de datos (⚠️ elimina todos los datos)
pnpm prisma:reset
```

### Comandos Avanzados

```bash
# Ver estado de migraciones
npx prisma migrate status

# Crear migración sin aplicar
npx prisma migrate dev --create-only

# Aplicar migraciones pendientes
npx prisma migrate deploy

# Formatear schema.prisma
npx prisma format

# Validar schema
npx prisma validate

# Generar diagrama ER (requiere extensión)
npx prisma generate --generator erd
```

## 🔧 Solución de Problemas

### Error: "Can't reach database server"

**Problema**: No se puede conectar a PostgreSQL

**Soluciones**:
1. Verificar que PostgreSQL está corriendo:
   ```bash
   Get-Service postgresql*
   ```

2. Verificar credenciales en `.env`

3. Verificar que el puerto 5432 está disponible:
   ```bash
   netstat -an | findstr :5432
   ```

4. Intentar conexión manual:
   ```bash
   psql -h localhost -U postgres -d yoteinvito
   ```

### Error: "Database does not exist"

**Solución**: Crear la base de datos manualmente:
```sql
psql -U postgres
CREATE DATABASE yoteinvito;
\q
```

### Error: "Migration failed to apply"

**Solución**: Resetear base de datos y volver a migrar:
```bash
pnpm prisma:reset
pnpm prisma:migrate
```

### Error: "Prisma Client not generated"

**Solución**: Generar el cliente manualmente:
```bash
pnpm prisma:generate
```

### Error en Seed: "Unique constraint failed"

**Problema**: Datos duplicados al ejecutar seed múltiples veces

**Soluciones**:
1. El seed ya limpia los datos automáticamente, pero si falla:
   ```bash
   pnpm prisma:reset
   pnpm seed
   ```

2. O comentar la sección de limpieza en `seed.ts` si quieres mantener datos

### Tipos TypeScript no actualizados

**Solución**: Regenerar el cliente:
```bash
pnpm prisma:generate
# Reiniciar TypeScript server en VS Code: Ctrl+Shift+P > "TypeScript: Restart TS Server"
```

## 🏗️ Estructura de Archivos

```
apps/api/
├── prisma/
│   ├── schema.prisma       # Definición del esquema
│   ├── seed.ts             # Script de seed
│   ├── README.md           # Documentación del schema
│   └── migrations/         # Historial de migraciones
│       └── YYYYMMDDHHMMSS_migration_name/
│           └── migration.sql
└── .env                    # Variables de entorno
```

## 📊 Verificar Instalación

Ejecuta estos comandos para verificar que todo está bien:

```bash
# 1. Verificar Prisma Client
npx prisma validate

# 2. Ver datos en Studio
pnpm prisma:studio

# 3. Query simple en tu código
# En src/index.ts o cualquier archivo:
```

```typescript
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function test() {
  const users = await prisma.user.count();
  console.log(`Total users: ${users}`);
}

test();
```

## 🔄 Workflow de Desarrollo

### Cambiar el Schema

1. Editar `prisma/schema.prisma`
2. Crear migración:
   ```bash
   pnpm prisma:migrate
   ```
3. El cliente se regenera automáticamente

### Resetear Todo

Si necesitas empezar de cero:

```bash
# Opción 1: Reset completo (elimina datos)
pnpm prisma:reset

# Opción 2: Manual
# 1. Eliminar carpeta migrations/
# 2. Eliminar todas las tablas en la BD
# 3. Ejecutar prisma:migrate de nuevo
```

## 🚀 Próximos Pasos

Después del setup:

1. ✅ Iniciar servidor: `pnpm dev`
2. ✅ Probar health check: `curl http://localhost:4000/health`
3. ✅ Probar login con usuarios demo
4. ✅ Explorar datos en Prisma Studio
5. ✅ Empezar a desarrollar features

## 📚 Recursos Adicionales

- [Prisma Quickstart](https://www.prisma.io/docs/getting-started/quickstart)
- [Prisma with PostgreSQL](https://www.prisma.io/docs/concepts/database-connectors/postgresql)
- [Prisma Migrate](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Prisma Studio](https://www.prisma.io/docs/concepts/components/prisma-studio)

## ✅ Checklist de Setup

- [ ] PostgreSQL instalado y corriendo
- [ ] Base de datos `yoteinvito` creada
- [ ] `.env` configurado con `DATABASE_URL`
- [ ] Dependencias instaladas (`pnpm install`)
- [ ] Prisma Client generado (`pnpm prisma:generate`)
- [ ] Migraciones aplicadas (`pnpm prisma:migrate`)
- [ ] Seed ejecutado (`pnpm seed`)
- [ ] Prisma Studio funciona (`pnpm prisma:studio`)
- [ ] Servidor corriendo (`pnpm dev`)
- [ ] Health check responde correctamente

---

¡Ahora estás listo para desarrollar! 🎉
