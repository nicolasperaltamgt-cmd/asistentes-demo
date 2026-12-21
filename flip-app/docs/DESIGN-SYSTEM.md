# Design System

Principios: claro antes que decorativo · una acción principal por pantalla · jerarquía por tamaño/peso, no por cajas · movimiento sutil (≤ 320 ms, respeta `prefers-reduced-motion`) · sin emojis decorativos, sin degradados, sombra solo en el botón Vender.

## Tokens (`app/globals.css`)
| Token | Valor | Uso |
|---|---|---|
| `paper` | #FFFAF6 | fondo (blanco cálido) |
| `surface` | #FFFFFF | superficies de formulario |
| `sunken` / `line` | #F6EFE9 / #ECE3DB | chips, divisores |
| `ink` / `ink-soft` | #14122B / #5E5C73 | texto (18,2:1 / 6,2:1 sobre papel) |
| `coral-600` | #D43C14 | botón primario, texto blanco encima (4,7:1 — AA) |
| `coral-500` | #F0532A | logotipo, íconos, superficies grandes (no para texto) |
| `coral-700` | #B8300C | texto coral sobre claro |
| `violet-600` / `violet-50` | #5B3BD0 / #F1EDFF | secundario: Smart Match, IA, protección |
| `ok` `warn` `danger` | #15803D · #A15C00 · #B42318 | estados (con sus `-soft`) |
Radio: control 14 px, tarjeta 18 px, píldora 999. Tipografía: Plus Jakarta Sans Variable (autoalojada, sin pedir a Google).
> El coral de marca puro (#F0532A) no llega a 4,5:1 con texto blanco; por eso el botón usa coral-600. Decisión consciente de accesibilidad.

## Componentes (`components/ui.tsx`, `product.tsx`, `chrome.tsx`)
Button/ButtonLink (primary, secondary, outline, ghost, danger) · Chip · Badge · DemoTag · Field/Input/Select/Textarea · Section · Row · Notice (violet, warn, ok, danger) · Empty · Stars · Avatar · Timeline · ProductCard/ProductImage/Price/FavButton · BottomNav · PageHeader · Logo.
Estados: hover, `:active` (scale .97), `:focus-visible` (anillo violeta 3 px), disabled, error (`aria-invalid` + `role="alert"`).

## Navegación
Barra inferior de 5 ítems; **Vender** elevado (54 px, coral, anillo del color del fondo). Pantallas secundarias: cabecera con "Volver".

## Accesibilidad (objetivo WCAG 2.2 AA)
Contraste verificado numéricamente · targets ≥ 44 px · `lang="es-AR"` · enlace "Saltar al contenido" · estados no solo por color · formularios con `label` y errores anunciados · timeline con texto para lectores de pantalla. Pendiente: auditoría con lector de pantalla real y axe (Fase 9).

## Imágenes
Las fotos de producto son **marcadores de posición** (ícono sobre tinte) hasta tener fotografía real. Se necesitan imágenes propias o licenciadas (ver `docs/LAUNCH-CHECKLIST.md`).
