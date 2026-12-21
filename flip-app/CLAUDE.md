# CLAUDE.md — reglas de trabajo en FLIP

Producto: marketplace de segunda mano (Argentina → LatAm). Lenguaje de la UI: español rioplatense (vos). Código y commits: claro, sin comentarios obvios.

## No negociable
- **Dinero**: enteros en centavos (`lib/money.ts`). Nunca `float`. Todo cálculo de tarifas pasa por `breakdown()`.
- **Nada falso**: datos ficticios marcados con `<DemoTag />`; no inventar compradores, ofertas, demanda ni métricas; no simular integraciones reales como si funcionaran. Un botón sin función no se agrega.
- **Cliente no es de fiar**: precios, permisos y estados se validan en el servidor. Un precio en la URL no se acepta (ver `checkout/[id]`).
- **Sin pagos reales, sin producción, sin contratar servicios** sin autorización explícita del dueño del proyecto.
- **Secretos**: nunca en el repo ni en `NEXT_PUBLIC_*` (salvo la anon key de Supabase). Ver `.env.example`.
- **FLIP AI** solo sugiere; el vendedor confirma. No garantiza autenticidad, estado ni precio.

## Convenciones
- TypeScript estricto, sin `any`. Componentes en `components/`, lógica pura en `lib/` (testeable con `node --test`).
- Estilos: tokens de `app/globals.css` (ver `docs/DESIGN-SYSTEM.md`). No colores sueltos ni sombras nuevas.
- Accesibilidad: objetivo WCAG 2.2 AA (contraste ≥ 4,5:1, blancos táctiles ≥ 44 px, foco visible, `aria-*`, `prefers-reduced-motion`).
- Antes de dar algo por hecho: `npm run typecheck && npm run test:unit && npm run test:e2e` + revisión visual.
- Un commit por cambio coherente; mensaje en español, en imperativo.

## Estado
Fase 1 completa (ver `docs/ROADMAP.md`). `flip/index.html` (en la raíz del repo) es el prototipo previo en un solo archivo; se conserva como referencia y está reemplazado por esta app.
