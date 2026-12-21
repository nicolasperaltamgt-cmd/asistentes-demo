# Pruebas

| Capa | Herramienta | Comando | Cubre |
|---|---|---|---|
| Lógica pura | `node --test` (TS nativo) | `npm run test:unit` | `lib/money.ts` (redondeo, conservación de importes, margen negativo, rechazo de no enteros), `lib/match.ts` (categoría, presupuesto, zona, tildes) |
| Tipos | `tsc` estricto | `npm run typecheck` | `noUncheckedIndexedAccess`, etc. |
| Navegación/UX | Playwright (Pixel 7) | `npm run test:e2e` | 34 rutas sin errores de consola ni elementos sin nombre accesible ni `img` sin `alt`; 404s; admin oculto en producción; registro con validación; barra inferior; búsqueda; favoritos; Estoy buscando → Smart Match; ofertas; chat → checkout con precio negociado; precio manipulado ignorado; carga de archivos inválidos; publicación con confirmación; solo el dueño edita |

Estado al cierre de Fase 1: 13 unitarias + 47 E2E en verde.

Pendiente: axe-core y lector de pantalla (Fase 9), pruebas de RLS contra Postgres real (Fase 2), contratos de webhooks y fixtures de proveedor (Fase 7), carga y rendimiento (Fase 9), regresión visual.
Sin tracing de Playwright por defecto (`--trace off`) para ahorrar CPU; usar `--trace on` para depurar.
