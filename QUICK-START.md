# ⚡ Guía Rápida de Inicio - Yo Te Invito

## 🎯 Estado Actual

### ✅ Completado
- Backend API instalado y configurado
- Archivo .env creado
- Dependencias instaladas
- Prisma Client generado
- Backend corriendo en http://localhost:4000

### ❌ Pendiente
- **PostgreSQL no está instalado**
- Migraciones sin ejecutar
- Datos demo sin cargar

---

## 🚀 Inicio Rápido (5 minutos con Docker)

### Paso 1: Instalar PostgreSQL con Docker

```powershell
# Verifica si tienes Docker
docker --version

# Si TIENES Docker, ejecuta:
docker run --name yoteinvito-postgres `
  -e POSTGRES_USER=user `
  -e POSTGRES_PASSWORD=password `
  -e POSTGRES_DB=yoteinvito `
  -p 5432:5432 `
  -d postgres:16

# Si NO tienes Docker, ve a DATABASE_SETUP.md para otras opciones
```

### Paso 2: Configurar Base de Datos

```powershell
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\api"

# Ejecutar migraciones
npx prisma db push

# Cargar datos demo (usuarios + eventos)
npm run db:seed

# Verificar datos (abre navegador)
npx prisma studio
```

### Paso 3: Verificar que Funciona

**Test 1: Health Check**
```powershell
# Abre en navegador:
# http://localhost:4000/health

# O desde PowerShell:
Invoke-WebRequest -Uri "http://localhost:4000/health" -UseBasicParsing
```

**Test 2: Login**
```powershell
$body = @{
    email = 'admin@yoteinvito.test'
    password = 'demo1234'
} | ConvertTo-Json

Invoke-WebRequest -Uri 'http://localhost:4000/api/auth/login' `
  -Method POST `
  -Body $body `
  -ContentType 'application/json' `
  -UseBasicParsing
```

**Si ves un token JWT, ¡funciona!** ✅

---

## 🖥️ Iniciar Frontend (Web App)

```powershell
# En una NUEVA terminal:
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\web"
npm run dev

# Abre navegador en:
# http://localhost:3000

# Click "Iniciar Sesión"
# Click "Auto-rellenar demo"
# Click "Iniciar Sesión"
# ✅ Debería funcionar sin errores!
```

---

## 📱 Iniciar Scanner PWA (Opcional)

```powershell
# En una NUEVA terminal:
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\scanner"
npm run dev

# Abre navegador en:
# http://localhost:3001

# Login:
# Email: scanner@yoteinvito.test
# Password: demo1234
```

---

## 📋 Usuarios Demo

Después de ejecutar el seed, tendrás estos usuarios:

| Email                      | Password   | Rol       | Descripción           |
|---------------------------|------------|-----------|----------------------|
| admin@yoteinvito.test     | demo1234   | ADMIN     | Administrador        |
| productora@yoteinvito.test| demo1234   | PRODUCTORA| Crear eventos        |
| rrpp@yoteinvito.test      | demo1234   | RRPP      | Relaciones públicas  |
| scanner@yoteinvito.test   | demo1234   | SCANNER   | Validador de tickets |
| user@yoteinvito.test      | demo1234   | USER      | Usuario normal       |

---

## 🎯 Checklist de Inicio

Antes de usar la aplicación:

- [ ] PostgreSQL corriendo (Docker o local)
  - Verificar: `Test-NetConnection localhost -Port 5432`
- [ ] Backend corriendo en terminal 1
  - Verificar: http://localhost:4000/health
- [ ] Frontend corriendo en terminal 2
  - Verificar: http://localhost:3000
- [ ] Migraciones ejecutadas
  - Comando: `npx prisma db push`
- [ ] Datos demo cargados
  - Comando: `npm run db:seed`

---

## 🔄 Reiniciar Todo (Si Algo Falla)

```powershell
# Detener todos los procesos Node.js
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force

# Si usas Docker, reiniciar PostgreSQL
docker restart yoteinvito-postgres

# Terminal 1: Backend
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\api"
npm run dev

# Terminal 2: Frontend (en NUEVA terminal)
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\web"
npm run dev

# Terminal 3: Scanner (opcional, en NUEVA terminal)
cd "c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\scanner"
npm run dev
```

---

## 🐛 Errores Comunes

### "Failed to fetch" en el frontend
**Causa:** Backend no está corriendo
**Solución:** Inicia el backend (ver arriba)

### "Can't reach database server at localhost:5432"
**Causa:** PostgreSQL no está corriendo
**Solución:** 
```powershell
# Docker:
docker start yoteinvito-postgres

# O instala PostgreSQL (ver DATABASE_SETUP.md)
```

### "express-rate-limit not found"
**Causa:** Dependencias no instaladas
**Solución:**
```powershell
cd apps\api
npm install
```

### "Prisma Client did not initialize"
**Causa:** Prisma Client no generado
**Solución:**
```powershell
cd apps\api
npx prisma generate
```

---

## 📚 Documentación Adicional

- **DATABASE_SETUP.md**: Guía detallada de configuración de PostgreSQL
- **START-BACKEND.md**: Guía de troubleshooting del backend
- **apps/api/API_IMPLEMENTATION.md**: Documentación de endpoints
- **apps/web/WEB_IMPLEMENTATION.md**: Documentación del frontend
- **apps/scanner/SCANNER_PWA.md**: Documentación del scanner

---

## 🎉 ¡Listo!

Si completaste todos los pasos:

1. **Backend:** http://localhost:4000/health debería responder
2. **Frontend:** http://localhost:3000 debería cargar
3. **Login:** Deberías poder iniciar sesión con los usuarios demo
4. **Admin Panel:** http://localhost:3000/admin (login como admin)
5. **Productora Panel:** http://localhost:3000/productora (login como productora)
6. **Scanner:** http://localhost:3001 (login como scanner)

---

**¿Problemas?** Consulta DATABASE_SETUP.md o START-BACKEND.md 🚀
