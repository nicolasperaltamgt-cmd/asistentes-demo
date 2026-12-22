# INVISIBLE STUDIO

Sitio comercial con demostración 3D interactiva (NEXUS X1, máquina ficticia).
Vite · TypeScript · Three.js · GSAP. Sin backend ni base de datos.

```bash
npm install
npm run dev           # desarrollo
npm run build         # sitio en dist/
npm run build:single  # un solo HTML en dist-single/index.html
```

## Antes de compartirlo

Editá `public/config.js` (o `dist/config.js` ya publicado):

```js
window.STUDIO_CONFIG = { whatsapp: '5491100000000', email: 'hola@tudominio.com', quoteValidityDays: 15 };
```

Sin número ni correo, los botones de envío no aparecen y el visitante solo puede copiar o imprimir la propuesta.
El formulario no envía ni guarda datos: arma la propuesta en el navegador.

## Publicar

**Netlify, sin cuenta de Git:** `npm run build` y arrastrá la carpeta `dist/` a https://app.netlify.com/drop.

**Netlify o Vercel conectado al repositorio:**

| Campo | Valor |
|---|---|
| Base / Root directory | `invisible-studio` |
| Build command | `npm run build` |
| Publish / Output | `invisible-studio/dist` (Netlify) · `dist` (Vercel) |

Después conectá un dominio propio desde el panel. Con el dominio definido, agregá en `index.html`
`og:url` y una `og:image` para que el enlace muestre vista previa en WhatsApp y LinkedIn.

## Alcance real de la demo

- Modelos 3D generados por código. No hay archivos GLB/GLTF ni Blender en esta versión;
  para un producto real se cargan con `GLTFLoader` en lugar de `src/three/nexus.ts`.
- El funcionamiento es una representación conceptual, no una simulación de ingeniería.
- Realidad aumentada: no implementada.
- En iPhone, "Pantalla completa" ocupa la ventana del navegador.

## Antes de vender

- Verificar que el nombre "Invisible Studio" esté libre (INPI y dominio).
- Validar precios y condiciones; revisar el texto de la propuesta con tu contador (facturación en pesos o dólares).
