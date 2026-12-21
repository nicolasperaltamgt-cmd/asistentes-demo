# Arquitectura

## Decisión: monolito modular en Next.js + Supabase
Para una startup en etapa inicial prima velocidad, costo y mantenibilidad sobre microservicios.

| Capa | Elección | Por qué / alternativa |
|---|---|---|
| Web | Next.js 16 (App Router) + React 19 | SSR/SEO para fichas de producto; PWA. Alt.: Vite SPA (peor SEO) |
| Lenguaje | TypeScript 5.9 estricto | TS 7 (port nativo) recién salió; se adopta cuando el ecosistema lo soporte |
| Estilos | Tailwind CSS 4 + tokens propios | Design System coherente sin librería de componentes pesada |
| Datos / Auth / Storage | Supabase (PostgreSQL, RLS, Auth, Storage, Realtime) | Todo en uno y barato; riesgo de acople → la lógica de negocio vive en `lib/` y es portable. Alt.: Neon + Auth.js + S3 |
| Validación | Zod (se incorpora en Fase 2 con los primeros endpoints) | No se instaló aún: sin endpoints no hay qué validar |
| Pruebas | `node --test` (lógica pura) + Playwright (navegación) | Cero dependencias extra para unit tests |
| Móvil | PWA hoy; nativo (Expo/React Native) después | Reutiliza `lib/` y el esquema; ver "Hacia nativo" |

Versiones verificadas en npm el 2026-12-21: next 16.5.3, react 19.3.1, tailwindcss 4.3.5, @playwright/test 1.66.1. Compatibilidad confirmada con `next build`. No se pudo consultar documentación de Supabase desde el sandbox: validar versión de `@supabase/supabase-js` al instalarla (Fase 2).

## Estructura
```
app/(auth)/   splash, onboarding, registro, login, recuperar
app/(tabs)/   inicio, explorar, vender, chats, perfil (con barra inferior)
app/(flow)/   resto de pantallas (con cabecera "volver")
app/admin/    panel independiente (404 en producción sin FLIP_DEMO_ADMIN; auth real en Fase 2)
components/   ui.tsx (sistema), product.tsx, chrome.tsx, catalog.tsx, …
lib/          money.ts, match.ts (lógica pura y testeada) · store.ts/draft.ts (estado local Fase 1) · demo-data.ts
supabase/     migraciones (borrador)
```

## Reglas de dominio
- Dinero: `bigint` en centavos en DB, `number` entero seguro en la app; `breakdown()` es la única fuente de tarifas. La orden guarda un *snapshot* de tarifas y su margen.
- El precio de una orden sale de la publicación o de una oferta aceptada **en la base**, nunca del cliente.
- Saldo del vendedor = suma de `ledger_entries` (libro mayor), no un campo editable.
- Webhooks: verificar firma, deduplicar por `(provider, event_id)`, responder idempotente.
- Operaciones financieras: `idempotency_key` único por intento.

## FLIP Protect (diseño)
`created → paid → shipped → delivered → completed` (+ `disputed`, `refunded`, `cancelled`). El pago se captura vía un **proveedor autorizado** (candidato: Mercado Pago Checkout/Marketplace con split — a verificar viabilidad legal y términos antes de la Fase 7). FLIP **no custodia dinero propio**: la retención y liberación las hace el proveedor; el libro mayor solo refleja. Liquidación al vendedor tras confirmación de recepción o plazo vencido. Todo en sandbox hasta revisión legal/técnica.

## FLIP Shipping (diseño)
Interfaz `CarrierAdapter { quote, createLabel, track, cancel, createReturn }` con adaptadores por operador (candidatos: Andreani, Correo Argentino, otros vía agregador). Estados normalizados en `shipment_status`. **Ninguna integración real existe todavía**; los códigos `DEMO-…` son ficticios.

## Smart Match
`wanted_searches` (demanda real) se cruza con publicaciones al activarse una (trigger/cola). MVP: SQL + `pg_trgm`, sin ML. Notificaciones por Web Push/email (Fase 5).

## FLIP AI
Interfaz `ListingAssistant.suggest(photos)` → `{title, description, brand?, model?, category, missing[], priceRange?}`. Proveedor de visión intercambiable (candidato: API de Claude con imágenes); salida validada con Zod; `priceRange` solo si hay ≥ N ventas comparables en DB.

## Hacia nativo
`lib/` sin dependencias de React/Next; contratos en Zod (Fase 2) compartibles; API en Route Handlers versionados (`/api/v1`). Monorepo (`packages/core`) cuando exista la app nativa.

## PWA
Manifest + íconos listos. Service worker/offline: Fase 9 (evitar cachear datos sensibles por error).
