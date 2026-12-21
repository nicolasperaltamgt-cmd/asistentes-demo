# Seguridad

## Estado (Fase 1)
Sin backend ⇒ superficie mínima. Implementado: cabeceras (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS), `/admin` inexistente en producción por defecto, validación de tipo/tamaño de imagen en cliente (UX), el checkout **no confía en precios de la URL** (test E2E), sin secretos en el repo (`.env*` ignorados).

## Controles planificados
| Riesgo | Control | Fase |
|---|---|---|
| Acceso no autorizado | Supabase Auth + RLS en toda tabla; admin por rol verificado en servidor + MFA | 2 |
| Inyección SQL | Solo consultas parametrizadas / cliente Supabase; sin SQL dinámico | 2 |
| XSS | React escapa por defecto; prohibido `dangerouslySetInnerHTML`; CSP con nonce | 9 |
| CSRF | Cookies `SameSite=Lax`+ tokens en mutaciones; Route Handlers validan `Origin` | 2 |
| Rate limiting | Límites por IP/usuario en login, ofertas, mensajes, subidas (Upstash/Redis o tabla) | 9 |
| Archivos | Validar magic bytes y tamaño en servidor, re-codificar imágenes, quitar EXIF/GPS, bucket privado + URLs firmadas, moderación | 3 |
| Pagos | Solo proveedor autorizado; precio calculado en servidor; `idempotency_key`; webhooks con firma verificada y deduplicados; sandbox hasta revisión | 7 |
| Fraude | Reglas (cuentas nuevas + alto valor, patrones de oferta), verificación de identidad, límites de monto iniciales | 8 |
| Datos personales | Minimización, RLS, cifrado en reposo del proveedor, política de privacidad (Ley 25.326 AR) | 2/10 |
| Auditoría | `audit_log` para acciones admin y financieras | 2/8 |
| Credenciales | Variables de entorno del hosting; service role solo en servidor; rotación | 2 |
| Moderación | Reportes, cola de revisión, política de contenido prohibido | 8 |

## Reglas
Nunca exponer claves privadas · nunca habilitar pagos reales ni guardar datos sensibles sin revisión · reportar vulnerabilidades al dueño del proyecto antes de cualquier lanzamiento.
