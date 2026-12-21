# Producto

**FLIP — Buy. Sell. Repeat.** Compraventa de segunda mano inspirada en el modelo de Vinted, adaptada a Latinoamérica. Empieza en Argentina.

## Propuesta de valor
Publicar gratis (objetivo: cero comisión al vendedor) · publicación asistida por IA · Smart Match entre compradores y vendedores · negociación por ofertas · pagos protegidos · envíos integrados · reputación y verificación.

## Modelo de negocio (hipótesis)
Ingreso = tarifa de protección al comprador (% + cargo fijo) + servicios opcionales (destacados). El vendedor cobra el 100 %.
**Hallazgo de la Fase 0:** con procesamiento ≈ 4,5 % del total e IVA 21 % sobre el ingreso, una protección de 5 % + $300 pierde plata incluso en ventas de $100.000 (test en `lib/money.test.ts`). El default actual es 8 % + $500, a validar con compradores. Alternativas: tarifa escalonada, trasladar el costo de procesamiento, mínimo por operación. Ver `docs/COSTS.md`.

## Hipótesis a validar con los primeros 100 usuarios
| # | Hipótesis | Señal mínima |
|---|---|---|
| H1 | La gente publica | % de registrados que publican en 7 días |
| H2 | Hay demanda | Búsquedas guardadas (`wanted_searches`) por publicación |
| H3 | Smart Match acelera ventas | Tiempo hasta la venta con vs. sin match |
| H4 | Aceptan la tarifa de protección | Conversión del checkout con tarifa visible |
| H5 | Vuelven | Retención a 30 días |
| H6 | Es rentable | Margen por transacción (`platform_margin_minor`) > 0 |

## Smart Match — reglas
Solo usa búsquedas reales guardadas por personas. Coincidencia determinística y explicable (`lib/match.ts`: categoría, presupuesto, zona, palabras). No se inventan compradores ni estadísticas de demanda; sin datos se muestra "0".

## FLIP AI — reglas
Sugiere (título, descripción, marca/modelo, categoría, información faltante, rango de precio **solo con datos suficientes**). El vendedor confirma todo (`seller_confirmed_at` obligatorio para publicar). Sin garantías de autenticidad, estado ni precio de mercado. Hoy **no está conectada**; el ejemplo en pantalla es fijo y está rotulado.

## Alcance MVP (prioridad)
Imprescindible: cuentas, publicar, explorar/buscar, favoritos, Estoy buscando + Smart Match, chat y ofertas, checkout en sandbox, seguimiento, reseñas, admin mínimo.
Después: IA real, logística real, reclamos completos, destacados, nativas.
