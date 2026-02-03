# ✅ Netflix-Style Home Implementada

## 📁 Archivos Creados/Modificados

### Lib (Data & Logic)
1. ✅ `lib/events.ts` - API client + mock data fallback

### Components (Reutilizables)
2. ✅ `components/hero-event.tsx` - Hero banner estilo Netflix
3. ✅ `components/event-card.tsx` - Card con hover overlay
4. ✅ `components/event-carousel.tsx` - Carrusel horizontal (wheel + drag)

### Pages (App Router)
5. ✅ `app/page.tsx` - Home con hero + carruseles
6. ✅ `app/eventos/[id]/page.tsx` - Detalle del evento
7. ✅ `app/globals.css` - Estilos para scrollbar hide

**Total:** 7 archivos

---

## 🎨 Características Estilo Netflix

### ✅ Diseño Oscuro
- Fondo: `bg-black`
- Texto: blanco/gris claro
- Gradientes sutiles
- Transparencias con backdrop-blur

### ✅ Hero Banner
- Imagen full-width con gradientes
- Título grande y bold
- Descripción destacada
- CTAs prominentes
- Badges (categoría, destacado)

### ✅ Carruseles Horizontales
- Scroll horizontal fluido
- Soporte para **mouse wheel** (scroll vertical → horizontal)
- Soporte para **drag** (click + arrastrar)
- Flechas navegación (visibles al hover)
- Smooth scroll animations
- Gap entre cards

### ✅ Event Cards
- Tamaño fijo: 280x420px
- Imagen con overlay gradient
- Hover: scale 1.05 + overlay más oscuro
- Info básica siempre visible
- Descripción + CTA visible solo en hover
- Badges: categoría, destacado

### ✅ Secciones
1. **Hero** - Evento destacado principal
2. **Destacados** - Eventos con `featured: true`
3. **Próximos** - Eventos en próximos 30 días
4. **Por Categoría** - Agrupados por categoría

---

## 🔌 API Integration

### Endpoint Consumido
```
GET /events/public
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "event-1",
      "name": "Fiesta Electrónica 2026",
      "description": "...",
      "date": "2026-03-15T22:00:00Z",
      "location": "Club Niceto",
      "capacity": 1000,
      "status": "publicado",
      "imageUrl": "https://...",
      "category": "Música",
      "featured": true,
      "productoraId": "prod-1",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

### Fallback a Mock
Si el API falla o no responde, automáticamente usa 6 eventos mock desde `lib/events.ts` con:
- Imágenes de Unsplash
- Categorías variadas (Música, Tecnología, Comedia, Arte, Deportes)
- Mix de `featured: true/false`
- Fechas futuras

---

## 🎯 Componentes Implementados

### 1. HeroEvent (`components/hero-event.tsx`)
**Props:**
- `event: Event`

**Features:**
- Hero full-width (70vh min)
- Imagen de fondo con gradientes
- Título gigante (4xl-6xl)
- Descripción
- Meta info (fecha, hora, ubicación, capacidad)
- CTAs: "Ver Detalles" + "Más Info"
- Badges: categoría, destacado

**Uso:**
```tsx
<HeroEvent event={heroEvent} />
```

---

### 2. EventCard (`components/event-card.tsx`)
**Props:**
- `event: Event`

**Features:**
- Card 280x420px fixed
- Imagen o gradient fallback
- Hover effects:
  - Scale 1.05
  - Overlay más oscuro
  - Descripción fade in
  - CTA "Ver Detalles" fade in
- Siempre visible:
  - Categoría badge
  - Título
  - Fecha + hora
  - Ubicación
- Destacado badge (top-right)

**Uso:**
```tsx
<EventCard event={event} />
```

---

### 3. EventCarousel (`components/event-carousel.tsx`)
**Props:**
- `title: string`
- `events: Event[]`

**Features:**
- Scroll horizontal
- **Mouse wheel support** (vertical scroll → horizontal)
- **Drag support** (click + arrastrar)
- Flechas navegación (← →)
  - Visible solo al hover del carousel
  - Auto-hide si no hay espacio para scroll
- Smooth scroll animation
- Gap 4 entre cards (16px)
- Cursor: grab / grabbing

**Uso:**
```tsx
<EventCarousel title="⭐ Destacados" events={featuredEvents} />
```

**Keyboard:**
- Mouse wheel up/down → scroll left/right
- Click + drag → pan horizontal

---

## 🗺️ Rutas Implementadas

### `/` (Home)
**Secciones:**
1. Hero con evento destacado principal
2. Carrusel "⭐ Destacados"
3. Carrusel "📅 Próximos Eventos"
4. Carruseles por categoría:
   - 🎵 Música
   - 💻 Tecnología
   - 😂 Comedia
   - 🎨 Arte
   - ⚽ Deportes
   - etc.

**Loading State:**
- Spinner animado
- Texto "Cargando eventos..."

**Empty State:**
- 🎉 emoji
- "No hay eventos disponibles"
- "Vuelve pronto..."

---

### `/eventos/[id]` (Detalle)
**Secciones:**
1. Hero con imagen del evento
2. Título + descripción
3. Info detallada (fecha, hora, ubicación, capacidad)
4. Sidebar de compra:
   - Tipos de entrada (placeholder)
   - Precios (placeholder)
   - CTA "🎫 Comprar Ahora"
   - Info: tickets digitales, validación, reventa
5. Carrusel "Eventos Relacionados"

**CTA "Comprar":**
- Visible pero no funcional
- Mensaje: "El flujo de compra estará disponible próximamente"
- **TODO listo** para conectar con flujo de compra cuando esté implementado

**Loading State:**
- Spinner animado
- Texto "Cargando evento..."

**Not Found:**
- 😕 emoji
- "Evento no encontrado"
- Link "Volver al inicio"

---

## 🚀 Cómo Probar

### Setup
```bash
# Terminal 1: Backend (opcional si usas mock)
cd apps/api
pnpm dev
# → http://localhost:4000

# Terminal 2: Frontend
cd apps/web
pnpm dev
# → http://localhost:3000
```

### Testing Home

**1. Abrir Home:**
```
http://localhost:3000
```

**Expected:**
- ✅ Hero con evento destacado
- ✅ Header fixed con navegación
- ✅ 3+ carruseles horizontales
- ✅ Cards con imágenes
- ✅ Fondo negro
- ✅ Footer

**2. Probar Scroll Horizontal:**
```
Mover mouse sobre carrusel
Usar mouse wheel → scroll horizontal ✓
Click + arrastrar → pan horizontal ✓
Hover carrusel → flechas visibles ✓
Click flecha → scroll smooth ✓
```

**3. Probar Hover Cards:**
```
Hover sobre event card:
  → Scale 1.05 ✓
  → Descripción aparece ✓
  → CTA "Ver Detalles" aparece ✓
  → Título cambia a purple ✓
```

**4. Probar Navigation:**
```
Click en card → Redirect /eventos/[id] ✓
Click "Ver Detalles" (hero) → Redirect /eventos/[id] ✓
```

---

### Testing Detalle

**1. Click en cualquier card:**
```
http://localhost:3000/eventos/1
```

**Expected:**
- ✅ Hero con imagen del evento
- ✅ Título + descripción
- ✅ Grid: contenido (2 cols) + sidebar (1 col)
- ✅ Info detallada con iconos
- ✅ Sidebar con tipos de entrada
- ✅ CTA "Comprar Ahora"
- ✅ Carrusel "Eventos Relacionados"
- ✅ Botón "Volver"

**2. Probar CTA:**
```
Click "🎫 Comprar Ahora"
Expected: (Sin acción por ahora - placeholder)
```

**3. Probar Related:**
```
Scroll down → Carrusel "Eventos Relacionados"
Click en card → Navega a ese evento ✓
```

---

## 🧪 Smoke Tests

### Test 1: Home Load
```bash
# Abrir
http://localhost:3000

# Expected
✅ Hero visible
✅ Min 1 carrusel visible
✅ Cards con imágenes
✅ No console errors
```

### Test 2: API Fallback
```bash
# Apagar API backend (Ctrl+C en terminal API)
# Refrescar home

# Expected
⚠️ Console: "API failed, using mock events"
✅ Home sigue funcionando con 6 eventos mock
✅ Carruseles visibles
```

### Test 3: Carousel Interaction
```bash
# Home loaded
# Hover sobre carrusel "Destacados"

# Expected
✅ Flechas ← → visibles
✅ Click flecha → scroll smooth
✅ Wheel up/down → scroll horizontal
✅ Click + drag → pan
```

### Test 4: Card Hover
```bash
# Hover sobre cualquier card

# Expected
✅ Scale 1.05
✅ Descripción fade in
✅ CTA "Ver Detalles" fade in
```

### Test 5: Detail Page
```bash
# Click en card
http://localhost:3000/eventos/1

# Expected
✅ Detalle completo visible
✅ Sidebar sticky
✅ Related events carousel
✅ "Volver" funciona
```

### Test 6: Not Found
```bash
http://localhost:3000/eventos/invalid-id

# Expected
✅ 😕 "Evento no encontrado"
✅ Link "Volver al inicio" funciona
```

---

## 🎨 Estilo Netflix Aplicado

### Color Palette
- Background: `black`
- Primary: `purple-600` (CTAs)
- Accent: `yellow-500` (destacado)
- Text: `white` / `gray-300` / `gray-400`

### Typography
- Hero Title: `text-4xl md:text-6xl font-bold`
- Section Title: `text-2xl font-bold`
- Card Title: `text-lg font-bold`
- Body: `text-base` / `text-sm`

### Spacing
- Section gaps: `mb-12` (48px)
- Card gaps: `gap-4` (16px)
- Padding: `px-4 md:px-8` (responsive)

### Effects
- Gradients: `from-black via-black/60 to-transparent`
- Backdrop blur: `backdrop-blur-sm`
- Transitions: `transition-all duration-300`
- Hover scale: `hover:scale-105`
- Shadows: `shadow-lg`

### Responsive
- Mobile first
- Breakpoints: `md:`, `lg:`
- Grid: `grid-cols-1 lg:grid-cols-3`
- Flexible: `flex-wrap`, `overflow-x-auto`

---

## 🔧 Funciones Utilitarias

### `lib/events.ts`

**`getPublicEvents()`**
- Fetch desde API `/events/public`
- Fallback a `MOCK_EVENTS` si falla
- Returns: `Event[]`

**`getEventById(id)`**
- Fetch desde API `/events/{id}/public`
- Fallback a mock por ID
- Returns: `Event | null`

**`getFeaturedEvents(events)`**
- Filtra eventos con `featured: true` y `status: publicado`
- Returns: `Event[]`

**`getUpcomingEvents(events)`**
- Filtra eventos en próximos 30 días
- Ordena por fecha ascendente
- Returns: `Event[]`

**`getEventsByCategory(events)`**
- Agrupa eventos por categoría
- Solo eventos `publicado`
- Returns: `Record<string, Event[]>`

---

## ✨ Features Destacadas

### 1. Carrusel con Wheel + Drag ⭐
El carrusel soporta **3 métodos de navegación**:
1. **Flechas** (click)
2. **Mouse wheel** (vertical → horizontal)
3. **Drag** (click + arrastrar)

**Implementación:**
```typescript
// Wheel support
const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    scrollRef.current.scrollLeft += e.deltaY;
};

// Drag support
const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
};

const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2; // Speed multiplier
    scrollRef.current.scrollLeft = scrollLeft - walk;
};
```

### 2. Smart Hero Selection 🎯
El hero muestra automáticamente:
1. Primer evento `featured: true`
2. Si no hay destacados, primer evento disponible

### 3. Auto-Hide Arrows 👁️
Las flechas de navegación:
- Solo visibles al hover del carousel
- Auto-hide si no hay espacio para scroll
- Update dinámico al scrollear

### 4. Related Events Inteligente 🧠
En `/eventos/[id]`, los eventos relacionados son:
1. Misma categoría que el evento actual
2. O eventos destacados
3. Excluye el evento actual
4. Máximo 6 eventos

---

## 📦 Dependencies Usadas

**Instaladas:**
- ✅ `date-fns` - Format fechas en español
- ✅ `@repo/shared/types` - Tipos compartidos
- ✅ `tailwindcss` - Estilos
- ✅ `next` - Routing + Server Components

**NO agregadas:**
- ❌ UI libraries (Swiper, Embla, etc.)
- ❌ Animation libraries (Framer Motion, etc.)
- ❌ Image libraries (next/image optimization por ahora usa `<img>`)

---

## 🚀 Status

### ✅ Completado
- [x] Home pública estilo Netflix
- [x] Hero banner con evento destacado
- [x] Carruseles horizontales (wheel + drag)
- [x] Event cards con hover overlay
- [x] Secciones: Destacados, Próximos, Por Categoría
- [x] Página detalle `/eventos/[id]`
- [x] CTA "Comprar" (placeholder)
- [x] API integration con fallback a mock
- [x] Responsive design
- [x] Fondo oscuro + tipografía clara
- [x] Componentes reutilizables

### 🔜 Próximos Pasos (fuera de scope)
- [ ] Implementar flujo de compra completo
- [ ] Optimizar imágenes (next/image)
- [ ] SEO metadata
- [ ] Loading skeleton states
- [ ] Error boundaries
- [ ] Analytics tracking

---

**Status:** ✅ **Home estilo Netflix completa y funcional!**

Carruseles con wheel + drag funcionando! 🎬🎉
