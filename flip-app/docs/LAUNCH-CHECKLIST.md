# Checklist de lanzamiento (beta privada)

**Bloqueantes (no se abre a usuarios reales sin esto):**
- [ ] Autorización explícita del dueño del proyecto para publicar.
- [ ] Fase 2–3 completas: cuentas, RLS probada, subida de imágenes validada.
- [ ] Revisión legal: Términos, Privacidad (Ley 25.326), reglas de contenido prohibido, tratamiento de fondos de terceros.
- [ ] Proveedor de pagos autorizado aprobado para marketplace; flujo probado en sandbox; revisión técnica de webhooks e idempotencia.
- [ ] Asesoría contable (IVA, facturación de la tarifa de protección).
- [ ] CSP con nonce, rate limiting, backups y restauración probada.
- [ ] Moderación mínima y canal de reportes operativo.
- [ ] `/admin` con auth + MFA; `FLIP_DEMO_ADMIN` ausente en producción.
- [ ] Sin datos de demostración visibles; sin `DemoTag` en flujos reales.

**Contenido:** fotografía real de producto e ilustraciones (propias o licenciadas), logotipo definitivo y revisión de marca, textos legales.
**Medición:** eventos para H1–H6 de `docs/PRODUCT.md`, dashboard de margen por transacción.
**Operación:** soporte (email/WhatsApp), plan de incidentes, política de reembolsos.
