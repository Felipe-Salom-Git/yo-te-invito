# 🗄️ Configuración de Base de Datos PostgreSQL

## 📋 Estado Actual

✅ Backend API corriendo en http://localhost:4000
❌ PostgreSQL **NO está instalado** en tu sistema

---

## 🎯 Opciones para Configurar PostgreSQL

Tienes **3 opciones** para configurar PostgreSQL:

### Opción 1: Docker (⚡ MÁS RÁPIDA - Recomendada)

Si tienes Docker instalado, esta es la opción más fácil:

```powershell
# Verificar si tienes Docker
docker --version

# Si tienes Docker, ejecuta:
docker run --name yoteinvito-postgres `
  -e POSTGRES_USER=user `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=yoteinvito `
  -p 5432:5432 `
  -d postgres:16

# Verificar que esté corriendo:
docker ps
```

**✅ LISTO!** Si esto funciona, salta a la sección "Verificación".

---

### Opción 2: Instalar PostgreSQL en Windows

**Descarga e instala PostgreSQL:**

1. Ve a: https://www.postgresql.org/download/windows/
2. Descarga el instalador (versión 16 recomendada)
3. Ejecuta el instalador
4. Durante la instalación:
   - Usuario: `postgres`
   - Contraseña: **ANÓTALA** (por ejemplo: `postgres`)
   - Puerto: `5432` (default)
   - Locale: Spanish, Spain

**Crear base de datos:**

```powershell
# Abrir psql (desde el menú inicio busca "SQL Shell (psql)")
# O desde PowerShell si agregaste PostgreSQL al PATH:
psql -U postgres

# Dentro de psql:
CREATE USER user WITH PASSWORD 'password';
CREATE DATABASE yoteinvito OWNER user;
\q
```

---

### Opción 3: Base de Datos en la Nube (Gratis)

**Supabase (Recomendado - Gratis):**

1. Ve a: https://supabase.com
2. Crea una cuenta gratis
3. Crea un nuevo proyecto
4. Copia la "Connection String" (Direct connection)
5. Actualiza `apps/api/.env`:

```env
DATABASE_URL="postgresql://postgres.xxx:password@aws-xxx.pooler.supabase.com:5432/postgres"
```

**Neon.tech (Alternativa - Gratis):**

1. Ve a: https://neon.tech
2. Crea una cuenta gratis
3. Crea un nuevo proyecto
4. Copia la "Connection String"
5. Actualiza `apps/api/.env`

---

## ✅ Verificación

Después de configurar PostgreSQL (con cualquier opción):

```powershell
# 1. Verifica que PostgreSQL esté escuchando
Test-NetConnection -ComputerName localhost -Port 5432

# 2. Actualiza apps/api/.env si es necesario
# Abre: apps/api/.env
# Verifica que DATABASE_URL sea correcto
```

---

## 🔧 Ejecutar Migraciones y Seed

Una vez que PostgreSQL esté corriendo:

```powershell
# Navega a apps/api
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\api"

# Genera Prisma Client (si no lo hiciste)
npx prisma generate

# Ejecuta las migraciones
npx prisma migrate deploy
# O si falla:
npx prisma db push

# Ejecuta el seed (usuarios y eventos demo)
npm run db:seed

# Verifica la base de datos
npx prisma studio
# Esto abre un navegador con una UI para ver los datos
```

---

## 🎯 Configuración Actual (apps/api/.env)

Tu archivo `.env` actual tiene:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/yoteinvito?schema=public"
```

**Esto funciona si:**
- ✅ PostgreSQL está corriendo en localhost:5432
- ✅ Existe un usuario `user` con password `password`
- ✅ Existe una base de datos `yoteinvito`

---

## 🚨 Solución Rápida con Docker (Copy-Paste)

Si quieres empezar YA:

```powershell
# 1. Verificar Docker
docker --version

# 2. Si tienes Docker, ejecuta TODO esto (copy-paste):
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito"

# Iniciar PostgreSQL en Docker
docker run --name yoteinvito-postgres `
  -e POSTGRES_USER=user `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=yoteinvito `
  -p 5432:5432 `
  -d postgres:16

# Esperar 5 segundos
Start-Sleep -Seconds 5

# Navegar a API
cd apps\api

# Generar Prisma Client
npx prisma generate

# Ejecutar migraciones
npx prisma db push

# Ejecutar seed
npm run db:seed

# Reiniciar backend (en terminal SEPARADA)
# npm run dev
```

**Ahora el backend debería funcionar completamente!**

---

## 📝 Comandos Útiles

```powershell
# Ver contenedores Docker corriendo
docker ps

# Ver logs de PostgreSQL
docker logs yoteinvito-postgres

# Detener PostgreSQL
docker stop yoteinvito-postgres

# Iniciar PostgreSQL (si ya existe)
docker start yoteinvito-postgres

# Eliminar contenedor (⚠️ borra todos los datos)
docker rm -f yoteinvito-postgres

# Conectar a PostgreSQL desde línea de comandos
docker exec -it yoteinvito-postgres psql -U user -d yoteinvito
```

---

## 🎯 Resumen - ¿Qué Hacer Ahora?

1. **Si tienes Docker:** Ejecuta la "Solución Rápida con Docker" arriba
2. **Si NO tienes Docker:** Instala PostgreSQL (Opción 2) o usa Supabase/Neon (Opción 3)
3. **Después:** Ejecuta migraciones y seed
4. **Finalmente:** El login debería funcionar en http://localhost:3000

---

## 🐛 Troubleshooting

### Error: "Can't reach database server at localhost:5432"
- **Causa:** PostgreSQL no está corriendo
- **Solución:** 
  - Docker: `docker start yoteinvito-postgres`
  - Windows: Inicia el servicio desde Services.msc
  - Verifica con: `Test-NetConnection localhost -Port 5432`

### Error: "password authentication failed for user"
- **Causa:** Credenciales incorrectas en DATABASE_URL
- **Solución:** Verifica `apps/api/.env` y ajusta user/password

### Error: "database yoteinvito does not exist"
- **Causa:** Base de datos no creada
- **Solución:** 
  - Docker: Verifica las variables de entorno al crear el contenedor
  - Windows: Ejecuta `CREATE DATABASE yoteinvito;` en psql

---

**Siguiente paso:** Elige una opción (Docker recomendado) y configura PostgreSQL 🚀
