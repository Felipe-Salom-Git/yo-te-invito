# 🧪 Guía de Testing - Home Netflix

## 🚀 Quick Start

### 1. Iniciar Servidores

```bash
# Terminal 1: API (opcional - hay fallback a mock)
cd apps/api
pnpm dev
# → http://localhost:4000

# Terminal 2: Web
cd apps/web
pnpm dev
# → http://localhost:3000
```

### 2. Verificar Health

**API (opcional):**
```bash
curl http://localhost:4000/health
# Expected: { "status": "ok", ... }
```

**Web:**
```
Abrir navegador: http://localhost:3000
Expected: Home Netflix-style visible ✓
```

---

## ✅ Test Cases

### Test 1: Home Load & Hero
```
URL: http://localhost:3000

✓ Hero banner visible (70vh)
✓ Imagen de fondo (o gradient)
✓ Título grande y bold
✓ Badges (categoría, destacado)
✓ CTAs "Ver Detalles" + "Más Info"
✓ Header fixed con navegación
✓ Fondo negro
```

### Test 2: Carruseles
```
Scroll down en home

✓ Min 3 carruseles visibles
✓ "⭐ Destacados"
✓ "📅 Próximos Eventos"
✓ Categorías: "🎵 Música", "💻 Tecnología", etc.
✓ Cards horizontales con gap
✓ Scroll horizontal funciona
```

### Test 3: Carousel Wheel Scroll
```
Hover sobre carrusel
Usar mouse wheel (scroll vertical)

✓ Carrusel scroll horizontal (no page scroll)
✓ Fluido y natural
✓ Funciona en todos los carruseles
```

### Test 4: Carousel Drag
```
Click y mantener sobre carrusel
Arrastrar mouse left/right

✓ Cursor cambia a "grabbing"
✓ Carrusel se mueve con el mouse
✓ Suelta → cursor vuelve a "grab"
```

### Test 5: Carousel Arrows
```
Hover sobre carrusel

✓ Flechas ← → aparecen (fade in)
✓ Click flecha → scroll smooth
✓ Flecha left oculta si al inicio
✓ Flecha right oculta si al final
```

### Test 6: Event Card Hover
```
Hover sobre cualquier card

✓ Scale 1.05 (zoom)
✓ Overlay más oscuro
✓ Descripción fade in (antes oculta)
✓ CTA "Ver Detalles" fade in
✓ Título cambia a purple-300
✓ Transición smooth (300ms)
```

### Test 7: Card Click Navigation
```
Click en cualquier card

✓ Redirect a /eventos/[id]
✓ Detalle del evento carga
✓ No errors en console
```

### Test 8: Event Detail Page
```
URL: http://localhost:3000/eventos/1

✓ Hero con imagen
✓ Badges (categoría, destacado)
✓ Título + descripción
✓ Grid: contenido (2/3) + sidebar (1/3)
✓ Info detallada (fecha, hora, ubicación, capacidad)
✓ Sidebar sticky (scroll down → sidebar fixed)
✓ Tipos de entrada (placeholder)
✓ CTA "🎫 Comprar Ahora"
✓ Mensaje: "flujo de compra próximamente"
✓ Carrusel "Eventos Relacionados"
✓ Footer
```

### Test 9: Detail Navigation
```
En /eventos/[id]

✓ Click "← Volver" → regresa a home
✓ Scroll down → Related events visible
✓ Click related card → navega a ese evento
✓ URL actualiza correctamente
```

### Test 10: Detail Not Found
```
URL: http://localhost:3000/eventos/invalid-id

✓ 😕 emoji visible
✓ "Evento no encontrado"
✓ Link "Volver al inicio"
✓ Click link → redirect a home
```

### Test 11: API Fallback (Mock)
```
# Apagar API backend (Ctrl+C en terminal)
# Refrescar http://localhost:3000

Console:
⚠️ "API failed, using mock events"

Page:
✓ Home sigue funcionando
✓ 6 eventos mock visibles
✓ Todos los carruseles funcionan
✓ Hero muestra "Fiesta Electrónica 2026"
✓ Imágenes de Unsplash visibles
```

### Test 12: Responsive Mobile
```
DevTools → Toggle device toolbar
Select: iPhone 12 Pro

✓ Hero responsive (título más pequeño)
✓ Cards mantienen tamaño (scroll horizontal)
✓ Sidebar en detalle va abajo (1 col)
✓ Header responsive
✓ Navegación funciona
```

### Test 13: Loading States
```
# Throttle Network en DevTools
# Refrescar home

✓ Spinner animado visible
✓ Texto "Cargando eventos..."
✓ Al cargar → spinner desaparece
✓ Contenido aparece
```

### Test 14: Empty State
```
# Modificar mock para retornar []
# (o API sin eventos)

✓ 🎉 emoji
✓ "No hay eventos disponibles"
✓ "Vuelve pronto..."
✓ No carruseles vacíos
```

### Test 15: Category Icons
```
En home, verificar carruseles por categoría:

✓ 🎵 Música
✓ 💻 Tecnología
✓ 😂 Comedia
✓ 🎨 Arte
✓ ⚽ Deportes
✓ 🎉 Otros (fallback)
```

---

## 🎨 Visual Checks

### Color Palette
```
✓ Background: negro puro (#000000)
✓ Primary CTA: purple-600 (#9333ea)
✓ Hover CTA: purple-700
✓ Destacado badge: yellow-500
✓ Texto principal: white
✓ Texto secundario: gray-300 / gray-400
```

### Typography
```
✓ Hero title: muy grande (4xl-6xl)
✓ Section titles: grandes (2xl)
✓ Card titles: medium (lg)
✓ Body text: normal (base/sm)
✓ Font weights: bold para títulos
```

### Spacing
```
✓ Header: fixed top con padding
✓ Hero: 70vh height
✓ Carruseles: 48px margin bottom
✓ Cards: 16px gap
✓ Consistent padding: 4-8 (responsive)
```

### Effects
```
✓ Gradientes sutiles (from-black via-black/60)
✓ Backdrop blur en overlays
✓ Smooth transitions (300ms)
✓ Hover scale (1.05)
✓ Shadows en CTAs
```

---

## 🔌 API Integration Tests

### Test API Connected
```bash
# Con API corriendo

# Check endpoint
curl http://localhost:4000/api/events/public

# Abrir home
http://localhost:3000

Console:
✓ No "API failed" warning
✓ Eventos desde API (no mock)
```

### Test API Public Event
```bash
curl http://localhost:4000/api/events/public

Expected:
{
  "success": true,
  "data": [
    {
      "id": "...",
      "name": "...",
      "status": "publicado",
      ...
    }
  ]
}
```

### Test API Event Detail
```bash
curl http://localhost:4000/api/events/clzq7i1k00001o4z2xyz/public

Expected:
{
  "success": true,
  "data": {
    "id": "clzq7i1k00001o4z2xyz",
    "name": "...",
    ...
  }
}
```

---

## 🐛 Common Issues & Solutions

### Issue: Carrusel no scroll horizontal
**Check:**
- ✅ `.scrollbar-hide` clase aplicada
- ✅ `overflow-x-auto` en container
- ✅ Cards con `flex-shrink-0`
- ✅ Cards con width fijo (280px)

### Issue: Wheel scroll no funciona
**Check:**
- ✅ `onWheel` handler definido
- ✅ `e.preventDefault()` presente
- ✅ `scrollRef.current` existe

### Issue: Drag no funciona
**Check:**
- ✅ `onMouseDown/Move/Up/Leave` handlers
- ✅ `isDragging` state
- ✅ Cursor styles (grab/grabbing)

### Issue: Imágenes no cargan
**Check:**
- ✅ `imageUrl` en evento existe
- ✅ URL válida (Unsplash accesible)
- ✅ Fallback gradient visible si no hay imagen

### Issue: Fecha muestra "Invalid Date"
**Check:**
- ✅ `date-fns` instalado
- ✅ Locale español importado
- ✅ `new Date(event.date)` válido

### Issue: API calls fallan
**Check:**
- ✅ Backend corriendo (port 4000)
- ✅ `.env.local` con `NEXT_PUBLIC_API_URL`
- ✅ CORS habilitado en backend
- ✅ Fallback a mock funciona

---

## ✅ Smoke Test Completo (5 min)

```bash
# 1. Start servers
cd apps/api && pnpm dev &
cd apps/web && pnpm dev

# 2. Abrir navegador
http://localhost:3000

# 3. Quick checks
✓ Home loads (negro, hero, carruseles)
✓ Hover card → zoom + overlay
✓ Wheel scroll → horizontal scroll
✓ Click + drag → pan horizontal
✓ Click card → detalle
✓ Detalle shows (info + sidebar)
✓ Click "Volver" → back to home
✓ No console errors

# 4. API fallback
Ctrl+C en terminal API
F5 en navegador
✓ Mock events load
✓ Todo funciona igual

# PASS ✅
```

---

## 📊 Performance Checks

### Lighthouse (Desktop)
```
Performance: >90
Accessibility: >90
Best Practices: >90
SEO: >80
```

### Network Tab
```
✓ Initial load: <2s (sin API)
✓ Event images: lazy load
✓ No memory leaks al scroll
✓ Smooth 60fps animations
```

### Console
```
✓ No errors
✓ No warnings críticos
✓ Solo info/warn de API fallback (esperado)
```

---

## 🎯 Checklist Final

### Funcionalidad
- [x] Home carga
- [x] Hero visible
- [x] Carruseles scroll horizontal
- [x] Wheel scroll funciona
- [x] Drag funciona
- [x] Arrows funciona
- [x] Cards hover effects
- [x] Click → detalle
- [x] Detalle completo
- [x] Related events
- [x] Not found page
- [x] API integration
- [x] Mock fallback
- [x] Loading states
- [x] Empty states

### Estilo
- [x] Fondo negro
- [x] Tipografía clara
- [x] Spacing prolijo
- [x] Hover effects smooth
- [x] Responsive
- [x] Netflix-like aesthetics

### Componentes
- [x] HeroEvent reutilizable
- [x] EventCard reutilizable
- [x] EventCarousel reutilizable
- [x] Props bien definidos
- [x] TypeScript types

### Rutas
- [x] `/` home
- [x] `/eventos/[id]` detalle
- [x] Navigation funciona
- [x] 404 handling

---

**Status:** ✅ **Ready for Production Testing!**

Todo funcional y sin errores! 🎬🚀
