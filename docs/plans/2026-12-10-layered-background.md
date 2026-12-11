# Plan: fondo por capas, interactivo con scroll (2026-12-10)

Referencias: `design-assets/bg-refs/layer1..4`. Las capas 1-3 vienen sobre blanco; en el sitio
(oscuro, `#05060b`) se componen encima de la capa 4 con mezcla aditiva.

## Qué se mantiene
La infraestructura de `src/components/world/` ya hace lo difícil y no se toca:
- `World3D.tsx`: decide full / lite / fallback (sin WebGL, reduced-motion, crash) y lo deja
  visible en `<html data-world data-world-reason>` + consola. Nada falla en silencio.
- `CameraRig.tsx`: la cámara recorre un waypoint por sección según el scroll + parallax del ratón.
- `AuroraRays.tsx`: fallback 2D en CSS cuando no hay 3D.

## Qué cambia (solo el contenido de la escena)

| Capa | Ref | Implementación | Reacción al scroll |
|---|---|---|---|
| 4 Nebulosa | layer4 | `Nebula.tsx`: quad a pantalla completa pegado a la cámara (shader). 4-5 nubes difusas azul/violeta/magenta/rojo con ruido fbm + banda diagonal de polvo de estrellas. Sustituye a `AuroraSky`. | Las nubes se desplazan lento con el progreso (parallax profundo) y cambian de tono poco a poco entre secciones. |
| 3 Ola de malla | layer3 | `MeshWave.tsx`: plano largo (≈160×14, 160×24 segmentos) deformado en el vertex shader con una torsión helicoidal; se dibuja como rejilla de líneas (fragment con `fract` sobre UV) azul→violeta, con brillo suave y bordes desvanecidos. Dos cintas cruzadas como en la ref. | La fase de la ola avanza con el scroll y su amplitud sube con la velocidad de scroll (se calma al parar). |
| 2 Red de nodos | layer2 | Reutiliza `AgentNodes` (ya existe) con acentos naranja: más nodos sobre la ola, líneas violeta finas, ~15% de nodos naranja (`#ff9d5c`). | Igual que hoy (la cámara viaja entre clusters) + las líneas ganan opacidad cerca de la cámara. |
| 1 Poliedros | layer1 | `Polyhedra.tsx`: 8-12 icosaedros/octaedros flotando a distintas profundidades. Cada uno = cara de cristal (`MeshPhysicalMaterial`, transmisión baja, tinte azul-violeta, iridescencia) + aristas (`EdgesGeometry`) + vértices brillantes. Algunos solo alambre, como en la ref. | Rotan con el scroll (más rápido al hacer scroll), suben/bajan en parallax y se inclinan hacia el ratón. |

`Starfield` se mantiene (encaja con la capa 4). Se retira `AuroraSky` de la escena (el archivo se borra).

## Nueva pieza compartida
`src/lib/world/scroll-velocity.ts`: función pura `smoothVelocity(prev, scrollDelta, dt)` →
velocidad normalizada 0..1 con decaimiento. Con test en vitest (TDD). La usan la ola y los poliedros.

## Rendimiento / modos
- `lite` (móvil, ≤4 núcleos): ola con la mitad de segmentos, 5 poliedros sin material físico
  (solo alambre + vértices), nebulosa a media resolución.
- `fallback`: sin cambios (aurora CSS).
- Se mantiene el velo radial oscuro de `World3D` para que el texto siga legible (contraste AA).

## Tareas
1. `scroll-velocity.ts` + test.
2. `Nebula.tsx` (capa 4), sustituye `AuroraSky` en `WorldScene`.
3. `MeshWave.tsx` (capa 3).
4. Ajuste de `AgentNodes` (capa 2, acentos naranja).
5. `Polyhedra.tsx` (capa 1).
6. Verificación: `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, y prueba real
   en el navegador (localhost:3006): capturas arriba / mitad / final del scroll, modo lite a 375px,
   consola sin errores, legibilidad del texto encima.

## Asunciones (confianza media)
- "Interactivo" = reacciona a scroll + ratón; no hay clics ni arrastre sobre el fondo
  (sigue con `pointer-events: none` para no tapar la página).
- Solo la home tiene el fondo 3D (como hoy); `/n8n`, `/projects`, `/notes` siguen igual.
- El fondo nuevo va en una rama propia, no en `feature/n8n-catalog` (que tiene cambios sin commit de otra tarea).
