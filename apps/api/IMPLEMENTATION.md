# Implementación del Backend - Yo Te Invito

## ✅ Tareas Completadas

### 1. Estructura de Carpetas

Se ha implementado una arquitectura por capas completa:

```
apps/api/
├── src/
│   ├── index.ts              # Entry point (importa server.ts)
│   ├── server.ts             # Inicialización del servidor y lifecycle
│   ├── app.ts                # Configuración de Express
│   ├── controllers/          # Manejadores de peticiones HTTP
│   │   ├── auth.controller.ts
│   │   ├── event.controller.ts
│   │   ├── example.controller.ts (nuevo)
│   │   └── ...
│   ├── services/             # Lógica de negocio
│   │   ├── auth.service.ts
│   │   ├── event.service.ts
│   │   └── ...
│   ├── repositories/         # Capa de acceso a datos (NUEVO)
│   │   ├── base.repository.ts
│   │   ├── user.repository.ts
│   │   └── index.ts
│   ├── routes/               # Definición de rutas
│   │   ├── auth.routes.ts
│   │   ├── event.routes.ts
│   │   ├── example.routes.ts (nuevo)
│   │   └── ...
│   ├── middleware/           # Middleware personalizado
│   │   ├── auth.ts
│   │   ├── logger.ts
│   │   └── rateLimiter.ts
│   ├── lib/                  # Librerías compartidas
│   │   ├── errors.ts         # AppError, asyncHandler, errorHandler
│   │   └── prisma.ts
│   └── utils/                # Utilidades (NUEVO)
│       ├── validation.ts     # Validación con Zod
│       ├── response.ts       # Respuestas estandarizadas
│       ├── logger.ts         # Logger mejorado
│       └── index.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── .env.example              # Variables de entorno
├── .eslintrc.json            # Configuración ESLint (NUEVO)
├── .prettierrc               # Configuración Prettier (NUEVO)
├── .prettierignore           # Ignorar archivos Prettier (NUEVO)
├── .eslintignore             # Ignorar archivos ESLint (NUEVO)
├── .gitignore                # Git ignore (NUEVO)
├── tsconfig.json             # Configuración TypeScript
├── package.json              # Scripts actualizados
└── README.md                 # Documentación completa (NUEVO)
```

### 2. Configuración TypeScript

✅ Ya existía y está bien configurado en `tsconfig.json`
- Extiende la configuración base del monorepo
- Paths configurados para imports con `@/*`

### 3. Scripts del package.json

Todos los scripts solicitados están disponibles:

#### Desarrollo
- `npm run dev` - Servidor de desarrollo con hot-reload
- `npm run build` - Compilar TypeScript a JavaScript
- `npm run start` - Ejecutar servidor en producción

#### Prisma
- `npm run prisma:migrate` - Ejecutar migraciones
- `npm run prisma:studio` - Abrir Prisma Studio
- `npm run prisma:generate` - Generar Prisma Client
- `npm run seed` - Ejecutar seed de base de datos

#### Calidad de Código
- `npm run lint` - Ejecutar ESLint
- `npm run lint:fix` - Corregir errores de ESLint
- `npm run format` - Formatear con Prettier
- `npm run format:check` - Verificar formato

### 4. Health Check

✅ Implementado en `app.ts`:

```typescript
GET /health
```

Responde con:
```json
{
    "success": true,
    "status": "ok",
    "message": "API is running",
    "timestamp": "2026-02-03T...",
    "version": "1.0.0",
    "environment": "development"
}
```

### 5. Manejo de Errores

✅ Implementado en `src/lib/errors.ts`:

#### AppError Class
Clase personalizada para errores operacionales:
```typescript
throw new AppError('User not found', 404);
```

#### asyncHandler Wrapper
Wrapper para manejar errores en funciones async sin try-catch:
```typescript
export const getUser = asyncHandler(async (req, res) => {
    const user = await userService.findById(req.params.id);
    sendSuccess(res, user);
});
```

#### errorHandler Middleware
Middleware global que captura todos los errores y los formatea apropiadamente.

### 6. Variables de Entorno

✅ Configuradas en `.env.example`:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL="postgresql://user:password@localhost:5432/yoteinvito?schema=public"
JWT_SECRET=your-super-secret-jwt-key-change-in-production-minimum-32-characters
JWT_EXPIRES_IN=7d
WEB_URL=http://localhost:3000
SCANNER_URL=http://localhost:3001
```

### 7. ESLint y Prettier

✅ Configurados con archivos de configuración:

- `.eslintrc.json` - Reglas de ESLint con soporte TypeScript
- `.prettierrc` - Estilo de código consistente
- `.eslintignore` y `.prettierignore` - Archivos a ignorar

### 8. Nuevas Utilidades Agregadas

#### Validation Utils (`utils/validation.ts`)
- Middleware `validate()` para validación con Zod
- Schemas comunes reutilizables (UUID, email, password, etc.)

#### Response Utils (`utils/response.ts`)
- `sendSuccess()` - Respuestas exitosas
- `sendPaginated()` - Respuestas paginadas
- `sendError()` - Respuestas de error
- `sendCreated()` - Respuesta de creación (201)
- `sendNoContent()` - Respuesta sin contenido (204)

#### Logger Utils (`utils/logger.ts`)
- Logger con colores para consola
- Niveles: info, warn, error, debug
- Automáticamente desactiva debug en producción

### 9. Capa de Repositorios

✅ Nueva capa agregada:

- `BaseRepository` - Clase base con operaciones CRUD comunes
- `UserRepository` - Ejemplo de repositorio específico
- Patrón Repository para abstraer acceso a datos

### 10. Ejemplos de Implementación

Se crearon archivos de ejemplo que demuestran el uso de:
- `example.controller.ts` - Uso de asyncHandler y respuestas estandarizadas
- `example.routes.ts` - Estructura de rutas con middleware

## 🚀 Cómo Ejecutar

### 1. Instalar Dependencias

```bash
cd apps/api
pnpm install
```

### 2. Configurar Variables de Entorno

```bash
cp .env.example .env
```

Editar `.env` con tus configuraciones:
- DATABASE_URL: Tu conexión a PostgreSQL
- JWT_SECRET: Una clave secreta fuerte (mínimo 32 caracteres)
- PORT: Puerto del servidor (default: 4000)

### 3. Configurar Base de Datos

```bash
# Generar Prisma Client
pnpm prisma:generate

# Ejecutar migraciones
pnpm prisma:migrate

# (Opcional) Seed de datos iniciales
pnpm seed
```

### 4. Ejecutar en Desarrollo

```bash
pnpm dev
```

El servidor estará corriendo en `http://localhost:4000`

### 5. Verificar Health Check

```bash
curl http://localhost:4000/health
```

O abre en tu navegador: `http://localhost:4000/health`

## 📝 Comandos Útiles

### Durante el Desarrollo

```bash
# Ejecutar servidor con hot-reload
pnpm dev

# Ver base de datos en GUI
pnpm prisma:studio

# Verificar tipos TypeScript
pnpm type-check

# Formatear código
pnpm format

# Corregir errores de linting
pnpm lint:fix
```

### Migraciones de Prisma

```bash
# Crear y aplicar migración
pnpm prisma:migrate

# Solo aplicar cambios sin crear migración (desarrollo)
pnpm prisma:push

# Abrir Prisma Studio
pnpm prisma:studio

# Resetear base de datos
pnpm prisma:reset
```

### Producción

```bash
# Compilar proyecto
pnpm build

# Ejecutar en producción
pnpm start
```

## 🏗️ Arquitectura por Capas

La aplicación sigue una arquitectura limpia con separación de responsabilidades:

```
Request → Route → Controller → Service → Repository → Database
                      ↓
                  Response
```

1. **Routes**: Define endpoints y aplica middleware
2. **Controllers**: Maneja requests/responses HTTP
3. **Services**: Contiene lógica de negocio
4. **Repositories**: Abstrae acceso a base de datos
5. **Middleware**: Procesa requests (auth, validation, etc.)

## 🔧 Tecnologías

- **Node.js** - Runtime
- **Express** - Framework web
- **TypeScript** - Lenguaje
- **Prisma** - ORM
- **PostgreSQL** - Base de datos
- **Zod** - Validación de esquemas
- **JWT** - Autenticación
- **bcrypt** - Hash de contraseñas
- **ESLint** - Linting
- **Prettier** - Formateo de código

## 📚 Próximos Pasos

1. Implementar más repositorios para otras entidades (Event, Ticket, etc.)
2. Agregar tests (Jest/Vitest)
3. Configurar CI/CD
4. Agregar documentación de API (Swagger)
5. Implementar rate limiting avanzado
6. Agregar logging estructurado (Winston/Pino)

## 🐛 Solución de Problemas

### Error: "Cannot connect to database"
- Verifica que PostgreSQL esté corriendo
- Revisa DATABASE_URL en .env
- Asegúrate de que la base de datos exista

### Error: "Module not found"
- Ejecuta `pnpm install`
- Ejecuta `pnpm prisma:generate`

### Puerto en uso
- Cambia PORT en .env
- O mata el proceso: `netstat -ano | findstr :4000` (Windows)

## ✨ Mejoras Implementadas

1. **Separación de concerns**: app.ts (configuración) vs server.ts (inicialización)
2. **Graceful shutdown**: Manejo adecuado de señales SIGTERM/SIGINT
3. **Error handling robusto**: AppError + asyncHandler + errorHandler
4. **Respuestas estandarizadas**: Utils para respuestas consistentes
5. **Validación con Zod**: Middleware reutilizable para validación
6. **Capa de repositorios**: Abstracción limpia del acceso a datos
7. **Logger mejorado**: Con colores y niveles
8. **Configuración de calidad**: ESLint + Prettier
9. **Documentación completa**: README con ejemplos
10. **404 handler**: Rutas no encontradas manejadas apropiadamente
