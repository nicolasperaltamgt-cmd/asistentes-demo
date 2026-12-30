# Evaluación de herramientas

Fecha: 30/12/2026. Dólar oficial de referencia: $1.655 (venta, Banco Nación, 29/12/2026). Presupuesto: $46.000, unos US$ 28.
Los precios de terceros salen de fuentes secundarias salvo que se indique; confirmalos en la página oficial antes de pagar.

## Decisión

| Necesidad | Elegido | Costo extra | Por qué |
|---|---|---|---|
| Cerebro de los agentes | Claude Code (`claude -p`) | $0 sobre tu plan | Ya lo tenés. Trabaja con archivos, busca en la web y devuelve datos estructurados. Probado acá. |
| Coordinación y oficina | Desarrollo propio, sin dependencias | $0 | Une agentes, clientes, campañas, facturación y rentabilidad en español. |
| Piezas gráficas | HTML + Chrome del taller propio | $0 | Texto perfecto, marca exacta y edición infinita. No hace fotos. |
| Reels animados | HTML + Chrome + ffmpeg | $0 | Tipografía y gráfica animada. Sin sonido: la música se agrega al publicar, desde la app. |
| Fotos generadas | ChatGPT Plus, a mano | $0 sobre tu plan | El plan no incluye API: se genera en ChatGPT y se sube al material del cliente. |
| Hosting de la web | GitHub Pages o Netlify | $0 | Sitio estático. |
| Dominio | NIC Argentina, `.com.ar` | ~$8.500 por año | Necesita CUIT o CUIL y clave fiscal. |

## Plataformas de agentes

| Herramienta | Licencia | Lo bueno | Lo que falta para esta agencia | Veredicto |
|---|---|---|---|---|
| [Paperclip](https://github.com/paperclipai/paperclip) | MIT | La alternativa más seria: organigrama mixto de personas y agentes, presupuestos, aprobaciones, rutinas y adaptador para Claude Code | Clientes, campañas, facturas y rentabilidad no vienen armados; sus bases de datos figuran como experimentales. Pide Node 24.11 | Plan B si la oficina propia queda chica |
| [CrewAI](https://github.com/crewAIInc/crewAI) | MIT | Rápido para prototipos | Es una librería: hay que construir la oficina igual, y pide API paga | No |
| [LangGraph](https://github.com/langchain-ai/langgraph) | MIT | Flujos con estado y pausas humanas | Mismo caso, con más curva | No |
| [n8n](https://github.com/n8n-io/n8n) | Sustainable Use (no es open source estricto) | Muy bueno para conectar servicios | No es un equipo de agentes | Más adelante, para integraciones |

No instalé ni medí estas cuatro: la evaluación sale de su documentación, su licencia y comparativas publicadas.

## Producción y publicación

| Herramienta | Costo | API | Nota |
|---|---|---|---|
| [HyperFrames](https://github.com/heygen-com/hyperframes) | Gratis, Apache 2.0 | Local | Mismo enfoque que el taller propio. Sirve si hacen falta videos más complejos |
| [Remotion](https://github.com/remotion-dev/remotion) | Gratis para uso individual o empresas de hasta 3 empleados | Local | Atención: requiere licencia al pasar los 3 empleados |
| [Kokoro](https://github.com/hexgrad/kokoro) | Gratis, Apache 2.0 | Local | Voz en off local. Falta probar la calidad en rioplatense |
| ElevenLabs | Tu cuenta tiene 10.000 créditos por mes sin usar | Sí | La mejor opción para voces. Confirmá la licencia comercial de tu plan antes de usarla con clientes |
| Higgsfield | Tu cuenta tiene 0,75 créditos | Sí | No alcanza para producir. No recargar por ahora |
| API de imágenes de Gemini | Desde ~US$ 0,03 por imagen, prepago mínimo de US$ 5 | Sí | Primera compra útil cuando haya un cliente que necesite fotos generadas en volumen |
| [Postiz](https://github.com/gitroomhq/postiz-app) | Gratis si lo alojás vos (AGPL); nube desde ~US$ 29 por mes | Sí | Para programar publicaciones cuando haya 2 o 3 clientes. Hoy conviene Meta Business Suite, gratis |
| Meta Ads | Gratis; se paga la pauta | Sí | Hay servidores MCP para que un agente lea resultados. No lo conecté: hoy se importan por planilla y nadie puede gastar pauta por error |

## Límites reales
- **Uso de Claude con tu plan.** Hoy `claude -p` consume el límite de tu suscripción y no se cobra aparte ([ayuda oficial](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan)). Los límites están pensados para "uso individual y ordinario", y para productos o servicios Anthropic pide una clave de API ([condiciones](https://code.claude.com/docs/en/legal-and-compliance)). Usarlo vos para tu propio trabajo parece compatible, pero la documentación no lo dice explícitamente. **Antes de que entren empleados o varios clientes, pasá a clave de API**: se define `ANTHROPIC_API_KEY` y no hay que cambiar nada más.
- **No se puede automatizar todavía:** publicar en redes, mandar mensajes y cargar pauta. El sistema los deja aprobados y listos; la acción la hacés vos.
- **La oficina trabaja mientras tu computadora esté prendida.** Un servidor propio cuesta por mes y conviene recién con clientes.

## Orden de inversión sugerido
1. Dominio `.com.ar`: ~$8.500.
2. Guardar el resto. El monotributo, si todavía no lo tenés, arranca en $49.527 por mes en la categoría A (diciembre de 2026): **supera todo el presupuesto**, así que conviene inscribirte cuando esté por cerrarse la primera venta. Confirmalo con un contador.
3. Con el primer abono cobrado: clave de API o plan superior de Claude y, si hace falta, imágenes por API.

## Fuentes
[Agencia Digital, tarifario](https://agenciadigital.com.ar/tarifario-marketing-digital-argentina/) · [FINMI, precios 2026](https://finmi.com.ar/blog/cuanto-cuesta-agencia-marketing-digital-argentina) · [Web360](https://web360.com/blog/marketing-digital/cuanto-cuesta-contratar-una-agencia-de-marketing-digital-en-argentina-guia-2026/) · [Mind Circus](https://mindcircus.agency/blog/agencia-de-redes-sociales-argentina-que-hace-cuanto-cobra) · [Dólar, Página 12](https://www.pagina12.com.ar/2026/12/29/dolar-blue-dolar-hoy-a-cuanto-cotizan-el-martes-29-de-diciembre-de-2026/) · [Monotributo, Ámbito](https://www.ambito.com/informacion-general/ultima-cuota-del-monotributo-del-ano-cuanto-hay-que-pagar-arca-diciembre-2026-n6351669) · [Dominios .com.ar](https://hostinglab360.com.ar/precios-dominios-argentina) · [Imágenes con Gemini](https://www.aifreeapi.com/en/posts/gemini-image-api-free-tier) · [Postiz, precios](https://www.socialync.io/compare/postiz.md)
