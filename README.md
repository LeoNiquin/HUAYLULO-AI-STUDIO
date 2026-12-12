# HUAYLULO AI STUDIO

Estudio web instalable (PWA) para desarrollar historias cinematográficas desde Android y Windows.

## Primera versión
- Panel de inicio con estética cinematográfica negra y dorada.
- Creación y guardado local de proyectos.
- Ficha inicial del personaje El Huaylulo.
- Biblioteca de proyectos.
- Diseño adaptable a móviles y escritorio.
- Base PWA con caché para recursos principales.

## Estado
Versión inicial 0.1.0. Los proyectos se guardan en el almacenamiento local del navegador de cada dispositivo. La generación real de guiones con IA, imágenes, voces y videos todavía requiere integrar y probar servicios externos; no está habilitada en esta versión.

## Publicación
Activa GitHub Pages desde Settings → Pages → Deploy from a branch → main → /(root).


## Motor de imágenes con Cloudflare Workers AI

El código del endpoint está en `cloudflare-worker/worker.js`. Usa **FLUX.2 [klein] 4B**, que admite hasta cuatro imágenes de referencia para guiar la generación de cada escena.

### Preparar el Worker en Cloudflare

1. Inicia sesión en Cloudflare y abre **Workers & Pages**.
2. Crea un Worker nuevo llamado `huaylulo-image-engine`.
3. Copia el contenido de `cloudflare-worker/worker.js` en el editor del Worker y publícalo.
4. En **Settings → Bindings**, añade un binding de **Workers AI** con el nombre exacto `AI`.
5. En **Settings → Variables and Secrets**, crea la variable `ALLOWED_ORIGIN` con el origen exacto de GitHub Pages (por ejemplo, `https://tuusuario.github.io`; sin la ruta del repositorio).
6. Guarda y vuelve a desplegar el Worker.

La dirección del Worker tendrá una forma similar a `https://huaylulo-image-engine.<tu-subdominio>.workers.dev`. El endpoint de generación es `/generate`.

### Prueba básica

Abre la dirección raíz del Worker. Debe responder con un estado JSON que identifique el servicio y el modelo. La generación recibe un formulario multipart con el campo `prompt` y hasta cuatro archivos `reference_0` a `reference_3`.

**Importante:** este Worker prepara el motor del lado servidor; la interfaz de HUAYLULO AI STUDIO todavía debe conectarse a su dirección para ofrecer el botón de generar y guardar imágenes por escena. No publiques claves de API en el código del navegador. La cuota gratuita y los costos dependen del consumo real de Workers AI; revisa la página oficial de precios antes de producir en volumen.
