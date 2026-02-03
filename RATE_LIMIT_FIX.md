# ✅ Error 429 "Too Many Requests" - RESUELTO

## 🐛 Error Original

```
Server error: 429 Too Many Requests
```

---

## 🔍 Causa del Error

El backend tenía **rate limiting muy restrictivo** aplicado a todas las rutas:
- **Límite:** 100 requests cada 15 minutos
- **Aplicado a:** Todas las rutas (incluyendo desarrollo)
- **Problema:** Durante desarrollo con hot reload, se alcanzan los límites rápidamente

### Por qué ocurre en desarrollo:

1. **Hot reload** causa múltiples requests
2. **AuthProvider** llama a `/auth/me` en cada carga
3. **Navegación** entre páginas genera múltiples requests
4. **Desarrollo activo** = muchas recargas de página
5. **100 requests en 15 min** es muy poco para desarrollo

---

## ✅ Soluciones Implementadas

### 1. Rate Limiting Deshabilitado en Desarrollo

**Cambio en `app.ts`:**

```typescript
// Antes: ❌ Aplicado siempre
app.use(generalLimiter);

// Ahora: ✅ Solo en producción o si se habilita explícitamente
if (process.env.NODE_ENV === 'production' || process.env.ENABLE_RATE_LIMIT === 'true') {
    app.use(generalLimiter);
    console.log('✓ Rate limiting enabled');
} else {
    console.log('⚠ Rate limiting disabled (development mode)');
}
```

### 2. Límites Más Permisivos en Desarrollo

**Cambio en `rateLimiter.ts`:**

```typescript
// General limiter
const MAX_REQUESTS = parseInt(
    process.env.RATE_LIMIT_MAX_REQUESTS || 
    (isDevelopment ? '1000' : '100')  // 10x más en dev
);

// Auth limiter
max: isDevelopment ? 50 : 5,  // 10x más intentos de login en dev
```

### 3. Variable de Entorno para Control

**Nueva en `.env`:**

```env
# Deshabilita rate limiting completamente en desarrollo
DISABLE_RATE_LIMIT=true
```

---

## 🔧 Archivos Modificados

### 1. `apps/api/src/middleware/rateLimiter.ts`
```typescript
✅ Límites más permisivos en development
✅ Skip function para deshabilitar si DISABLE_RATE_LIMIT=true
✅ Detección automática de ambiente (isDevelopment)
```

### 2. `apps/api/src/app.ts`
```typescript
✅ Rate limiting condicional (solo producción por defecto)
✅ Log claro del estado del rate limiting
✅ Variable ENABLE_RATE_LIMIT para forzar en desarrollo si se necesita
```

### 3. `apps/api/.env`
```env
✅ Agregado: DISABLE_RATE_LIMIT=true
```

### 4. `apps/api/.env.example`
```env
✅ Documentadas las nuevas variables
✅ Comentarios explicativos
```

---

## 🚀 IMPORTANTE: Reinicia el Backend

El backend necesita reiniciarse para cargar las nuevas variables de entorno.

### Opción 1: Reinicio Manual

**En la terminal donde corre el backend:**

```powershell
# Presiona Ctrl+C para detener
# Luego reinicia:
npm run dev
```

### Opción 2: Reinicio del Workspace Completo

**En la terminal raíz:**

```powershell
# Detener todo
Ctrl+C

# Reiniciar
npm run dev
```

### Verificación

Deberías ver en la consola:

```
⚠ Rate limiting disabled (development mode)
```

O si está habilitado:

```
✓ Rate limiting enabled
```

---

## ✅ Después del Reinicio

### 1. Recarga el Navegador

```
http://localhost:3000
```

**Presiona:**
```
Ctrl + Shift + R  (Hard reload)
```

### 2. Verifica que Funciona

- ✅ Navega libremente entre páginas
- ✅ Recarga múltiples veces
- ✅ No más error 429
- ✅ Console limpia

---

## 📊 Configuración de Rate Limiting

### Desarrollo (Default)

| Aspecto | Valor |
|---------|-------|
| Rate limiting general | ❌ Deshabilitado |
| Límite de requests | 1000 (si habilitado) |
| Ventana de tiempo | 15 minutos |
| Login attempts | 50 intentos |

### Producción

| Aspecto | Valor |
|---------|-------|
| Rate limiting general | ✅ Habilitado |
| Límite de requests | 100 |
| Ventana de tiempo | 15 minutos |
| Login attempts | 5 intentos |

---

## ⚙️ Variables de Entorno

### Para Desarrollo

```env
NODE_ENV=development
DISABLE_RATE_LIMIT=true  # Recomendado: deshabilita rate limiting
```

### Para Testing con Rate Limiting

```env
NODE_ENV=development
ENABLE_RATE_LIMIT=true  # Fuerza habilitar rate limiting
RATE_LIMIT_MAX_REQUESTS=1000  # Límite alto para testing
```

### Para Producción

```env
NODE_ENV=production
# No incluir DISABLE_RATE_LIMIT
RATE_LIMIT_MAX_REQUESTS=100  # Límite estricto
```

---

## 🎯 Estrategia de Rate Limiting

### Por Tipo de Ruta

| Ruta | Límite | Ventana | Razón |
|------|--------|---------|-------|
| **General** | Deshabilitado (dev) / 100 (prod) | 15 min | Protección general |
| **Auth Login** | 50 (dev) / 5 (prod) | 15 min | Prevenir brute force |
| **Scanner** | 30 | 1 min | Prevenir spam de escaneos |

### Rutas Específicas

Algunas rutas tienen su propio rate limiter:

```typescript
// Auth routes - authLimiter aplicado a /login
router.post('/login', authLimiter, authController.login);

// Scanner routes - scannerLimiter aplicado
router.post('/validate', scannerLimiter, scannerController.validate);
```

---

## 🐛 Troubleshooting

### Aún ves error 429

1. **Verifica que reiniciaste el backend**
   ```powershell
   # Detén con Ctrl+C y reinicia
   npm run dev
   ```

2. **Verifica el .env**
   ```powershell
   cat apps/api/.env | Select-String "DISABLE"
   # Debe mostrar: DISABLE_RATE_LIMIT=true
   ```

3. **Verifica los logs del backend**
   Deberías ver:
   ```
   ⚠ Rate limiting disabled (development mode)
   ```

4. **Limpia caché del navegador**
   ```
   Ctrl + Shift + R
   ```

### Quiero probar rate limiting en desarrollo

```env
# En apps/api/.env
DISABLE_RATE_LIMIT=false
ENABLE_RATE_LIMIT=true
RATE_LIMIT_MAX_REQUESTS=20  # Límite bajo para testing
```

Luego reinicia el backend.

---

## 💡 Mejores Prácticas

### Desarrollo Local
✅ **Recomendado:** `DISABLE_RATE_LIMIT=true`
- Permite desarrollo sin interrupciones
- Hot reload funciona sin problemas
- Testing rápido

### Testing/Staging
⚠️ **Opcional:** `ENABLE_RATE_LIMIT=true` con límites altos
- Prueba la lógica de rate limiting
- Límites permisivos para testing

### Producción
✅ **Requerido:** Rate limiting habilitado (por defecto)
- Protección contra ataques
- Límites estrictos
- Monitoreo activo

---

## 📝 Checklist de Verificación

Después de aplicar los cambios:

- [x] Archivos modificados (4 archivos)
- [x] `.env` actualizado con `DISABLE_RATE_LIMIT=true`
- [ ] **Backend reiniciado** (¡IMPORTANTE!)
- [ ] Navegador recargado (Ctrl+Shift+R)
- [ ] Verificar que no hay error 429
- [ ] Verificar log del backend: "Rate limiting disabled"

---

## ✅ Resultado

| Antes | Ahora |
|-------|-------|
| ❌ Error 429 frecuente | ✅ Sin errores |
| ❌ 100 requests / 15 min | ✅ Ilimitado en dev |
| ❌ Rate limiting siempre activo | ✅ Solo en producción |
| ❌ Hot reload problemático | ✅ Hot reload fluido |

---

## 🎉 Resumen

1. **Rate limiting deshabilitado en desarrollo** por defecto
2. **Límites 10x más permisivos** cuando está habilitado
3. **Control total** via variables de entorno
4. **Producción protegida** automáticamente

---

**⚠️ ACCIÓN REQUERIDA: Reinicia el backend para aplicar los cambios!**

```powershell
# En la terminal del backend
Ctrl+C
npm run dev
```

**Luego recarga el navegador (Ctrl+Shift+R) y el error 429 desaparecerá!** ✅

---

**Última actualización:** 2026-02-03
**Archivos modificados:** 4
**Requiere restart:** ✅ SÍ (backend)
**Estado:** RESUELTO (después de reiniciar) ✅
