# Plan: fondo de planeta que se expande con el scroll (2026-12-10)

Referencias (en `~/Downloads`):
- **Página 2 = el look.** Planeta oscuro con continentes en líneas finas, borde de atmósfera
  azul → violeta → naranja, anillos finos inclinados, vía láctea tenue y constelaciones solo en
  los lados. Capas guardadas en `design-assets/planet-refs/`.
- **Página 1 = el movimiento.** Planeta 3D que crece con el scroll, la cámara se acerca, los
  anillos giran, el hero hace zoom y se desvanece al bajar, la tarjeta destacada entra inclinada
  (rotateX 11° → 0°), barra de progreso fina arriba y todo suavizado (lerp ≈ 0.065).

Las dos páginas comparten el mismo UI que ya tiene tu sitio (nav en píldora, tarjetas de cristal,
botón con brillo). Lo que cambia es el fondo y los movimientos, no el contenido.

## Decisión principal (recomendada): planeta 3D procedural con el look de la 2
Hago el planeta en 3D (shader) imitando la imagen de la página 2, en vez de usar sus imágenes.
- Las imágenes de la 2 son de 1344×756: al crecer ×2,5 con el scroll se ven borrosas en
  pantallas grandes. En 3D se ve nítido a cualquier tamaño y puede girar de verdad.
- Alternativa: usar las 4 imágenes con parallax en CSS (más rápido de hacer, carga instantánea,
  pero borroso al ampliarse y el planeta no gira).

## Qué se reemplaza / qué se mantiene
- **Se reemplaza** la escena actual (ola de malla, red de nodos, poliedros y la cámara que viaja
  por waypoints) por: espacio profundo + planeta + atmósfera + anillos.
- **Se mantiene** la infraestructura: `World3D` (modos full/lite/fallback, avisos visibles,
  nada falla en silencio), `ScrollSignal`, la zona despejada detrás del texto y la aurora CSS
  como fallback.
- **Sin puntitos:** ni estrellas ni polvo en los anillos (dijiste que se ven raros). La vía
  láctea queda como bruma suave. Constelaciones: no, salvo que las pidas.

## Tareas
1. `lib/world/planet-pose.ts` + test (TDD): función pura `planetPose(progress)` → escala del
   planeta (1 → ~2,6), distancia de cámara, altura del planeta, giro de anillos. Suavizado tipo
   página 1.
2. `Planet.tsx`: esfera con shader. Océano azul marino, continentes procedurales dibujados como
   líneas finas brillantes (sin puntos), luz lateral con terminador, borde fresnel
   azul→violeta→naranja como la imagen. Capa de atmósfera aditiva.
3. `Rings.tsx`: anillo inclinado de bandas concéntricas finas (shader sobre `RingGeometry`),
   giran con el tiempo y más con el scroll.
4. `PlanetRig.tsx` + `WorldScene`: cámara que se acerca con el scroll + parallax del ratón;
   `Nebula` re-tintada a azul marino oscuro como la 2. Se retiran MeshWave, AgentNodes,
   Polyhedra y CameraRig de la escena.
5. Movimientos del contenido (página 1), en un hook `useScrollMotion`:
   barra de progreso arriba; hero hace zoom (×1,15), sube y se desvanece al salir;
   la tarjeta Helix destacada entra inclinada; velo que oscurece un poco el fondo sobre las
   tarjetas para que se lean. Todo desactivado con `prefers-reduced-motion`.
6. Lite (móvil): menos segmentos, sin parallax de ratón. Fallback: aurora CSS (como hoy).
7. Verificación: tests, `tsc`, lint, build, y navegador (inicio / mitad / final, móvil 375px,
   consola limpia, legibilidad).

## Asunciones (confianza media)
- "El diseño de la 2" = su fondo (planeta realista con anillos), no un cambio de textos/secciones.
- El planeta crece hasta ocupar casi todo el fondo al final de la página, sin tapar el texto
  (velo + zona despejada).
- Solo en la home, como el fondo actual.
- Se sigue en la rama actual `feature/n8n-catalog`, sin commit hasta que lo apruebes.
