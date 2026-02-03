# Script de Diagnóstico - Backend API
Write-Host "=== Diagnóstico Backend API ===" -ForegroundColor Cyan
Write-Host ""

# 1. Check si el puerto 4000 está escuchando
Write-Host "1. Verificando puerto 4000..." -ForegroundColor Yellow
$port4000 = Get-NetTCPConnection -LocalPort 4000 -ErrorAction SilentlyContinue
if ($port4000) {
    Write-Host "   ✓ Puerto 4000 está EN USO" -ForegroundColor Green
    Write-Host "   Estado: $($port4000.State)" -ForegroundColor Green
} else {
    Write-Host "   ✕ Puerto 4000 NO está escuchando" -ForegroundColor Red
    Write-Host "   >> EL BACKEND NO ESTÁ CORRIENDO <<" -ForegroundColor Red
    Write-Host ""
    Write-Host "SOLUCIÓN:" -ForegroundColor Yellow
    Write-Host "Abre una NUEVA terminal y ejecuta:" -ForegroundColor White
    Write-Host "  cd apps\api" -ForegroundColor Cyan
    Write-Host "  npm run dev" -ForegroundColor Cyan
    Write-Host ""
}

# 2. Check si el health endpoint responde
Write-Host ""
Write-Host "2. Verificando health endpoint..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/health" -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
    Write-Host "   ✓ Backend responde correctamente" -ForegroundColor Green
    Write-Host "   Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "   Response: $($response.Content)" -ForegroundColor Gray
} catch {
    Write-Host "   ✕ Backend NO responde" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

# 3. Check archivo .env
Write-Host ""
Write-Host "3. Verificando archivo .env..." -ForegroundColor Yellow
$envPath = "apps\api\.env"
if (Test-Path $envPath) {
    Write-Host "   ✓ Archivo .env existe" -ForegroundColor Green
    $envContent = Get-Content $envPath
    if ($envContent -match "DATABASE_URL") {
        Write-Host "   ✓ DATABASE_URL configurado" -ForegroundColor Green
    } else {
        Write-Host "   ✕ DATABASE_URL no encontrado" -ForegroundColor Red
    }
    if ($envContent -match "JWT_SECRET") {
        Write-Host "   ✓ JWT_SECRET configurado" -ForegroundColor Green
    } else {
        Write-Host "   ✕ JWT_SECRET no encontrado" -ForegroundColor Red
    }
} else {
    Write-Host "   ✕ Archivo .env NO existe" -ForegroundColor Red
    Write-Host "   >> Crea el archivo apps\api\.env <<" -ForegroundColor Red
}

# 4. Check node_modules
Write-Host ""
Write-Host "4. Verificando dependencias..." -ForegroundColor Yellow
if (Test-Path "apps\api\node_modules") {
    Write-Host "   ✓ node_modules existe" -ForegroundColor Green
} else {
    Write-Host "   ✕ node_modules NO existe" -ForegroundColor Red
    Write-Host "   >> Ejecuta: cd apps\api && npm install <<" -ForegroundColor Red
}

# 5. Test login endpoint
Write-Host ""
Write-Host "5. Probando endpoint de login..." -ForegroundColor Yellow
try {
    $body = @{
        email = "admin@yoteinvito.test"
        password = "demo1234"
    } | ConvertTo-Json

    $response = Invoke-WebRequest -Uri "http://localhost:4000/api/auth/login" `
        -Method POST `
        -Body $body `
        -ContentType "application/json" `
        -TimeoutSec 3 `
        -UseBasicParsing `
        -ErrorAction Stop
    
    Write-Host "   ✓ Login endpoint responde" -ForegroundColor Green
    Write-Host "   Status: $($response.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "   ✕ Login endpoint NO responde" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

# 6. Check PostgreSQL
Write-Host ""
Write-Host "6. Verificando PostgreSQL..." -ForegroundColor Yellow
$port5432 = Get-NetTCPConnection -LocalPort 5432 -ErrorAction SilentlyContinue
if ($port5432) {
    Write-Host "   ✓ PostgreSQL está corriendo en puerto 5432" -ForegroundColor Green
} else {
    Write-Host "   ✕ PostgreSQL NO está corriendo" -ForegroundColor Red
    Write-Host "   >> Necesitas instalar/iniciar PostgreSQL <<" -ForegroundColor Red
    Write-Host "   Ver: DATABASE_SETUP.md para instrucciones" -ForegroundColor Yellow
}

# Resumen
Write-Host ""
Write-Host "=== RESUMEN ===" -ForegroundColor Cyan

$allGood = $port4000 -and $port5432

if ($allGood) {
    Write-Host "✓ Todo está FUNCIONANDO correctamente!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Puedes usar la aplicación:" -ForegroundColor White
    Write-Host "  • Frontend: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "  • Backend: http://localhost:4000" -ForegroundColor Cyan
    Write-Host "  • Login con: admin@yoteinvito.test / demo1234" -ForegroundColor Cyan
} elseif ($port4000 -and -not $port5432) {
    Write-Host "⚠ Backend corriendo PERO PostgreSQL NO" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "El backend está corriendo pero no puede conectarse a la base de datos." -ForegroundColor White
    Write-Host ""
    Write-Host "SOLUCIÓN RÁPIDA (con Docker):" -ForegroundColor Yellow
    Write-Host "  docker run --name yoteinvito-postgres ``" -ForegroundColor Cyan
    Write-Host "    -e POSTGRES_USER=user ``" -ForegroundColor Cyan
    Write-Host "    -e POSTGRES_PASSWORD=password ``" -ForegroundColor Cyan
    Write-Host "    -e POSTGRES_DB=yoteinvito ``" -ForegroundColor Cyan
    Write-Host "    -p 5432:5432 ``" -ForegroundColor Cyan
    Write-Host "    -d postgres:16" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "O consulta DATABASE_SETUP.md para otras opciones" -ForegroundColor White
} elseif (-not $port4000 -and $port5432) {
    Write-Host "⚠ PostgreSQL corriendo PERO Backend NO" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "PASOS PARA INICIAR BACKEND:" -ForegroundColor Yellow
    Write-Host "  1. Abre una NUEVA terminal PowerShell" -ForegroundColor White
    Write-Host "  2. cd 'c:\Users\Felipe Salom\Desktop\Yo-Te-Invito\apps\api'" -ForegroundColor Cyan
    Write-Host "  3. npm run dev" -ForegroundColor Cyan
    Write-Host "  4. Espera el mensaje: 'Server running on http://localhost:4000'" -ForegroundColor White
} else {
    Write-Host "✕ NI Backend NI PostgreSQL están corriendo" -ForegroundColor Red
    Write-Host ""
    Write-Host "Consulta QUICK-START.md para iniciar todo desde cero" -ForegroundColor Yellow
    Write-Host "O DATABASE_SETUP.md para configurar PostgreSQL primero" -ForegroundColor Yellow
}

Write-Host ""
