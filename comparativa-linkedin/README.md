# Comparativa navideña 2026: Mercado Libre / Coca-Cola

Video 1080×1350, 36 s. Los comerciales no se incluyen en el repositorio: hay que contar con autorización de uso.

## Uso

1. Copiar los originales como `fuentes/mercadolibre.mp4` y `fuentes/cocacola.mp4`.
2. Opcional: elegir escenas en `config.json`, en segundos `[inicio, duración]`. Cada marca debe sumar 15 s:
   `"escenas": [[2.0, 4], [11.5, 6], [24.0, 5]]`
3. Ejecutar:

```bash
python3 editar.py
```

Salida: `salida/comparativa_linkedin.mp4` y `salida/portada_linkedin.jpg`.
Requiere Python 3 y FFmpeg 6.1 o superior con `drawtext`. Con `"escenas": []` toma tres tramos de 5 s
(inicio, medio y cierre); es una selección mecánica y hay que revisarla.

El audio es el original de cada escena. Solo se ajusta el volumen general para emparejar ambas piezas.

## Comerciales

| Campaña | Pieza | Canal | Enlace |
|---|---|---|---|
| Coca-Cola «Enjoy Joy» | :30 | Oficial | https://www.youtube.com/watch?v=DqV0bcaIzNc |
| Coca-Cola «Enjoy Joy» | Segunda pieza del comunicado | Oficial | https://www.youtube.com/watch?v=AeMsuO793Q0 |
| Mercado Libre «Entregas con magia» | Video de la ficha técnica | Adlatina (Oxobox) | https://main.oxobox.net/EwIscobL/player/ |
| Mercado Libre «Entregas con magia» | 1:00 | PortalPublicitario (no oficial) | https://www.youtube.com/watch?v=Y0s_9HgC6WU |
| Mercado Libre «Entregas con magia» | :15, verificada por contenido | Oficial | https://www.youtube.com/watch?v=5GuwN60h9ZA |
| Mercado Livre, Navidad | 1:00, título en portugués, sin confirmar que sea esta campaña | Oficial Brasil | https://www.youtube.com/watch?v=cuZH4iCoM5o |

## Fuentes

- Mercado Libre, ficha técnica (30/11/2026): https://www.adlatina.com/campa%C3%B1as/entregas-con-magia
- Mercado Libre, producción íntegra con IA: https://www.adlatina.com/publicidad/preestreno-los-repartidores-hacen-magia-para-pasar-desapercibidos-en-el-spot-de-mercado-libre-y-gut-buenos-aires
- Coca-Cola, comunicado oficial (19/11/2026): https://www.coca-colacompany.com/media-center/coca-cola-2026-holiday-campaign
- Coca-Cola, sin IA generativa: https://www.fastcompany.com/91647554/coca-cola-ditched-the-ai-for-its-new-holiday-ad
- Coca-Cola, créditos: https://www.bandt.com.au/coca-cola-ditches-ai-for-new-us-holiday-campaign/

El comunicado de Coca-Cola no menciona la IA. Ese dato y los créditos provienen de la prensa, consultada
a través de un buscador.
