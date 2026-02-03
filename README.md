# Yo Te Invito - Monorepo

Plataforma de gestión y venta de entradas para eventos, construida con Turborepo.

## 📁 Estructura del Proyecto

```
yo-te-invito/
├── apps/
│   ├── web/                    # Aplicación web principal (Next.js)
│   │   ├── app/                # App Router
│   │   ├── components/         # Componentes React
│   │   ├── lib/                # Utilidades
│   │   └── package.json
│   ├── scanner/                # Scanner PWA (Next.js)
│   │   ├── app/                # App Router
│   │   ├── components/         # Componentes del scanner
│   │   ├── lib/                # Lógica offline
│   │   └── package.json
│   └── api/                    # Backend API (Express + TypeScript)
│       ├── src/
│       │   ├── routes/         # Rutas de la API
│       │   ├── controllers/    # Controladores
│       │   ├── services/       # Lógica de negocio
│       │   └── index.ts        # Entry point
│       ├── prisma/             # Prisma schema y migraciones
│       └── package.json
├── packages/
│   ├── shared/                 # Tipos y esquemas compartidos
│   │   ├── src/
│   │   │   ├── types/          # TypeScript types
│   │   │   ├── schemas/        # Zod schemas
│   │   │   └── index.ts
│   │   └── package.json
│   └── tsconfig/               # Configuraciones TypeScript compartidas
│       ├── base.json           # Config base para Node.js
│       ├── nextjs.json         # Config para Next.js
│       └── package.json
├── turbo.json                  # Configuración de Turborepo
├── package.json                # Root package.json con workspaces
└── README.md
```

## 🚀 Stack Tecnológico

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5.7+
- **Styling**: Tailwind CSS
- **State**: Zustand
- **Validation**: Zod
- **PWA**: next-pwa (scanner)

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Auth**: JWT + bcrypt
- **Validation**: Zod

### Monorepo
- **Tool**: Turborepo
- **Package Manager**: npm workspaces

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Compilar paquete shared
cd packages/shared
npm run build
cd ../..
```

## 🛠️ Desarrollo

### Ejecutar todas las apps

```bash
npm run dev
```

### Ejecutar apps individuales

```bash
# Web app (puerto 3000)
npm run dev:web

# Scanner PWA (puerto 3001)
npm run dev:scanner

# API (puerto 4000)
npm run dev:api
```

## 🏗️ Build

```bash
# Build todas las apps
npm run build

# Build apps individuales
npm run build:web
npm run build:scanner
npm run build:api
```

## 📝 Scripts Disponibles

### Root
- `npm run dev` - Ejecutar todas las apps en modo desarrollo
- `npm run build` - Compilar todas las apps
- `npm run lint` - Ejecutar linter en todas las apps
- `npm run type-check` - Verificar tipos en todas las apps
- `npm run clean` - Limpiar node_modules y builds

### Apps/Web
- `npm run dev` - Servidor de desarrollo (puerto 3000)
- `npm run build` - Build de producción
- `npm run start` - Servidor de producción

### Apps/Scanner
- `npm run dev` - Servidor de desarrollo (puerto 3001)
- `npm run build` - Build de producción con PWA
- `npm run start` - Servidor de producción

### Apps/API
- `npm run dev` - Servidor de desarrollo con hot reload
- `npm run build` - Compilar TypeScript
- `npm run start` - Servidor de producción
- `npm run db:generate` - Generar Prisma Client
- `npm run db:push` - Push schema a DB
- `npm run db:migrate` - Ejecutar migraciones
- `npm run db:studio` - Abrir Prisma Studio

### Packages/Shared
- `npm run build` - Compilar tipos y schemas
- `npm run dev` - Watch mode para desarrollo

## 🔗 Importaciones Cross-Package

El paquete `@repo/shared` exporta tipos y esquemas que pueden ser importados en cualquier app:

```typescript
// En web, scanner o api
import { Event, createEventSchema } from '@repo/shared';
import { User, loginSchema } from '@repo/shared';

// Validación con Zod
const validatedData = createEventSchema.parse(data);
```

## 🗄️ Base de Datos

### Setup inicial

1. Crear base de datos PostgreSQL
2. Copiar `.env.example` a `.env` en `apps/api`
3. Configurar `DATABASE_URL`
4. Ejecutar migraciones:

```bash
cd apps/api
npm run db:migrate
```

## 🌐 URLs de Desarrollo

- **Web App**: http://localhost:3000
- **Scanner PWA**: http://localhost:3001
- **API**: http://localhost:4000
- **API Health**: http://localhost:4000/health

## 📱 PWA Scanner

El scanner es una Progressive Web App que funciona offline:

- Validación de QR codes sin conexión
- Sincronización automática cuando hay conexión
- Almacenamiento local con IndexedDB
- Service Worker para cache

## 🔐 Seguridad

- QR codes firmados con HMAC
- JWT para autenticación
- Bcrypt para passwords
- Validación con Zod en frontend y backend
- Rate limiting (a implementar)

## 📋 Próximos Pasos

1. ✅ Configurar monorepo Turborepo
2. ✅ Crear paquete shared con tipos y Zod
3. ✅ Configurar apps (web, scanner, api)
4. ⏳ Implementar Prisma schema
5. ⏳ Migrar código V0 a apps/web
6. ⏳ Implementar autenticación JWT
7. ⏳ Integrar payment providers
8. ⏳ Implementar scanner offline

## 🤝 Contribuir

Este es un proyecto privado. Para contribuir, contactar al equipo de desarrollo.

## 📄 Licencia

Privado - Todos los derechos reservados
