# FLIP — Buy. Sell. Repeat.

Marketplace de segunda mano para Latinoamérica (arranca en Argentina). Este directorio es la aplicación web (Next.js, PWA instalable).

> **Estado: Fase 1 — identidad visual, Design System y navegación.** Todo lo que se ve usa datos de demostración marcados como tales. No hay cuentas, servidor, IA, pagos ni envíos reales todavía.

## Cómo correrlo

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run test:unit    # dinero y Smart Match (node --test, sin dependencias)
npm run test:e2e     # Playwright: construye, levanta y recorre la app (móvil)
```

El panel `/admin` solo existe en desarrollo (o con `FLIP_DEMO_ADMIN=1`): no tiene autenticación hasta la Fase 2.

## Documentación

| Archivo | Contenido |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Reglas de trabajo para agentes y colaboradores |
| [docs/PRODUCT.md](docs/PRODUCT.md) | Visión, hipótesis del MVP, alcance |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Stack, módulos, modelo de datos, decisiones |
| [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md) | Tokens, componentes, accesibilidad |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Fases 0–10 y qué falta |
| [docs/SECURITY.md](docs/SECURITY.md) | Modelo de amenazas y controles |
| [docs/COSTS.md](docs/COSTS.md) | Servicios a contratar, costos, economía por operación |
| [docs/TESTING.md](docs/TESTING.md) | Estrategia y estado de pruebas |
| [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md) | Requisitos antes de abrir a usuarios reales |

`supabase/migrations/0001_init.sql` es un **borrador** del esquema; no se aplicó a ninguna base.
