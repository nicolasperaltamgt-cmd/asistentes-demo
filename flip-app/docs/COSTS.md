# Costos y servicios externos

> **Límite de esta investigación:** el sandbox no pudo abrir las páginas de precios de los proveedores. Las cifras son **estimaciones de orden de magnitud a verificar** antes de contratar. No se contrató nada.

## Servicios (ninguno contratado)
| Servicio | Para qué | Costo esperado MVP | Alternativas | Requisitos |
|---|---|---|---|---|
| Hosting (Vercel/Netlify/Cloudflare) | Web | Plan gratuito/hobby para beta; pago al escalar | Fly.io, Railway | Cuenta, dominio |
| Supabase | DB, Auth, Storage | Plan gratuito para desarrollo; plan pago recomendado para producción (backups) | Neon+Auth.js+S3 | Cuenta; región São Paulo |
| Dominio | Marca | Pago anual bajo | — | Verificar disponibilidad de "FLIP" y marca en INPI |
| Proveedor de pagos autorizado (p. ej. Mercado Pago) | Cobros, split, retención | Comisión por transacción (≈ 4–7 % según medio y plazo — verificar) | Stripe (verificar disponibilidad en AR), Ualá Bis, Getnet | Persona jurídica/monotributo, CUIT, aprobación del proveedor para marketplace |
| Logística (Andreani, Correo Argentino, agregador) | Cotizar, etiquetas, tracking | Tarifa por envío (se traslada al comprador) | Moova/Shipnow/Envíopack | Contrato/cuenta empresa, API |
| IA de visión (Claude API u otro) | FLIP AI | Costo por imagen/token; presupuestar tope mensual | Modelos de otros proveedores | API key, tope de gasto |
| Email transaccional (Resend/Postmark) | Verificación, avisos | Gratuito en volumen bajo | SES | Dominio con SPF/DKIM |
| Monitoreo (Sentry) | Errores | Gratuito para empezar | — | — |
| Legal/contable | T&C, privacidad, IVA, custodia de fondos | Honorarios | — | **Obligatorio antes de mover dinero real** |

## Economía por operación (modelo del código, parámetros SUPUESTOS)
`lib/money.ts`: procesamiento 4,5 % del total cobrado · IVA 21 % sobre ingreso de FLIP · logística pass-through.
| Precio | Protección 5 % + $300 | Protección 8 % + $500 (default) |
|---|---|---|
| $100.000 + envío $4.500 | margen **−$754** | margen positivo |
Conclusión: con estos costos, 5 % no cubre procesamiento + IVA. Opciones: ≥ 8 % + fijo, tarifa escalonada, o trasladar el costo de procesamiento. Validar con datos reales del proveedor y asesor contable (el tratamiento de IVA puede ser distinto).
