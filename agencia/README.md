# Propaladora

Agencia de marketing para comercios y pymes, con su sistema operativo interno: 12 empleados virtuales que reciben trabajo, usan herramientas, se pasan insumos, se corrigen y entregan archivos terminados.

## Abrir la oficina

Necesitás [Node 22.13 o más nuevo](https://nodejs.org), [Claude Code](https://code.claude.com/docs) con la sesión iniciada, Google Chrome o Edge y [ffmpeg](https://ffmpeg.org) (sólo para videos). En Windows instalá Claude Code con el instalador nativo.

```bash
cd agencia
npm start
```

Entrá a http://localhost:4600 y creá tu cuenta de dueño. No hay nada que instalar con npm. La oficina sólo es accesible desde tu computadora y todo queda en `agencia/datos/`, que nunca se sube al repositorio. Hacé copia de esa carpeta.

## Cómo funciona

1. **Sumás un cliente** con su brief. Vera, la directora, arma el plan y lo reparte.
2. **Cada agente trabaja de verdad**: es una corrida de Claude Code encerrada en la carpeta de su tarea, con su perfil, su memoria y los trabajos de los que depende.
3. **Greta controla** cada entrega y la devuelve con correcciones concretas. Si hay algo que el autor no puede resolver, o se agotan las rondas, decidís vos.
4. **Vos aprobás** entregas, publicaciones, campañas, gastos y contactos. Aprobar no publica, no envía y no paga: deja el trabajo listo para que lo ejecutes.
5. Vera cierra el proyecto con un resumen y los próximos pasos.

Para pedir algo suelto, escribile a cualquiera en Mensajes o usá "Pedir un trabajo".

## Qué puede hacer cada uno

| Permiso | Quién | Alcance |
|---|---|---|
| Leer insumos | Todos | Sólo la carpeta de su tarea |
| Crear archivos | Todos menos Greta | Sólo la carpeta de su tarea |
| Buscar en la web | Ciro, Juana, Dante, Mora, Rafa | Lectura |
| Taller de imagen y video | Inés, Teo | Un único comando permitido, sin internet salvo Google Fonts |
| Publicar, enviar, pagar | Nadie | Se pide y lo decide una persona |

## Sumar personas

En **Equipo → Sumar una persona**. Entra con su usuario, recibe tareas en el mismo tablero que los agentes, usa sus insumos, entrega archivos y pasa por el mismo control. La dirección le asigna trabajo según sus responsabilidades.

| Rol | Ve | Puede |
|---|---|---|
| Dueño | Todo | Todo |
| Gerente | Todo menos finanzas | Pedir y reasignar trabajo, gestionar clientes, aprobar entregas y publicaciones |
| Miembro | Su departamento | Entregar, tomar tareas de su departamento, pedirles a sus agentes |

El camino hacia una agencia híbrida: la persona primero **supervisa** (queda a cargo del control de su departamento), después **toma** las tareas donde aporta más, y el agente queda como asistente. Para que entren desde otra computadora hace falta publicar la oficina detrás de una conexión segura (por ejemplo Tailscale) y definir `PROPALADORA_HOST` y `PROPALADORA_DOMINIOS`.

## Carpetas

| Carpeta | Contenido |
|---|---|
| `equipo/` | Perfiles y avatares |
| `servidor/` | Motor, permisos, API y taller de producción |
| `panel/` | La oficina |
| `marca/` | Manual, logos y tipografía |
| `web/` | Sitio público. Se edita `plantilla.html` y se completa `config.js` |
| `comercial/` | Paquetes, precios y presentación en PDF |
| `docs/` | Evaluación de herramientas |
| `pruebas/` | Pruebas automáticas |

Los precios viven sólo en `comercial/paquetes.json`. Después de cambiarlos, `npm run construir` actualiza la web y la presentación. `npm test` prueba el sistema sin gastar uso de Claude.
