# Informe final de revisión — STRNG:KB

Fecha de la revisión: 12-12-2026. Commit revisado: `609b2d4` ("Clean unused code and harden security").
Producción: https://xavierdevx.github.io/kettlebell-app/

Convención: **[C]** = comprobado por el revisor (comando, código o producción); **[S]** = supuesto o inferido, no verificado.

---

## 1. Resumen ejecutivo

El sitio es apto para producción como herramienta estática personal: el código es limpio, tipado en modo estricto y el generador de rutinas es robusto (16 744 configuraciones probadas sin un fallo). Su superficie de ataque es mínima: no hay backend, no hay datos de usuario y nada externo se renderiza como HTML. Los puntos débiles reales están en la cadena de suministro y el proceso: las alertas de Dependabot están desactivadas, no hay CI en los pull requests y la rama main no tiene protección. A eso se suman fallos visuales que se pasaron por alto: en 17 de los 36 ejercicios la animación da un salto brusco del codo o la rodilla, y el rojo de acento no alcanza el contraste AA. Nada de esto bloquea el uso, pero conviene corregirlo antes de dar el trabajo por cerrado.

## 2. Qué hace el sitio

- **Planificador** (`src/components/views/PlannerView.tsx`): 11 tipos de rutina (`src/domain/types.ts`, `routine-catalog.ts`) elegidos en un carrusel con patrón radiogroup y teclado (`RoutineTypeCarousel.tsx`), de 1 a 7 días y de 1 a 60 minutos, con frecuencia 1/2 para PPL y Upper/Lower, y modo "Libre" con selección de músculos. El generador (`src/domain/routine-generator.ts`, 870 líneas) es determinista por `seed` y valida la entrada con Zod (`schemas.ts`). Exporta a PDF (jsPDF + autotable, `src/lib/export-pdf.ts`) y a Excel (`write-excel-file/browser`, `src/lib/export-excel.ts`).
- **Ejercicios**: mapa muscular SVG interactivo con ratón, teclado y arrastre táctil (`BodyMapSvg.tsx`), panel de ejercicios relacionados y catálogo de 36 ejercicios con búsqueda insensible a acentos y filtros por patrón y nivel (`ExerciseCatalog.tsx`). Cada ejercicio tiene una figura de palitos en SVG con cinemática inversa de dos huesos (`src/lib/pose-figure/geometry.ts`) e interpolación por fases ponderadas (`interpolate.ts`, `poses.ts`). La animación usa `requestAnimationFrame` y se pausa fuera de pantalla con IntersectionObserver.
- **Navegación** por hash (`#ejercicios`) sin router (`src/lib/use-hash-mode.ts`); tema claro/oscuro guardado en `localStorage` (`ThemeToggle.tsx` y un script inline en `layout.tsx`).

## 3. Calidad del código y pruebas

### Verificación ejecutada [C]
| Comando | Resultado |
|---|---|
| `npx tsc --noEmit` | 0 errores (`strict` + `noUncheckedIndexedAccess`) |
| `npm run lint` | 0 avisos |
| `npm test` | 10 archivos, **123 tests OK** (2,1 s) |
| Último workflow de despliegue (run 49009090668) | success |

Al ejecutar `vitest` aparece un aviso: `vitest.config.ts` usa ESM y se carga como CommonJS. Hoy es inofensivo, pero fallará cuando Vite active `configLoader: 'native'` por defecto.

### Prueba exhaustiva propia [C]
Escribí una prueba temporal (fuera del repo) que recorre todas las combinaciones: 11 tipos × frecuencia 1/2 × 1–7 días × 13 duraciones × 4 semillas, y en "Libre" cada músculo por separado más los 12 juntos. En total, **16 744 configuraciones**. Resultado: 0 excepciones, 0 desajustes de días, la suma de minutos por bloque cuadra siempre con la duración pedida, ningún día vacío, ningún ejercicio ni `id` de bloque duplicado (las *keys* de React son seguras) y **ningún carácter fuera de WinAnsi** en el texto que va al PDF. Las tildes, "—", "×" y "·" se ven bien con Helvetica estándar. El núcleo del dominio es sólido.

### Fortalezas
- Dominio separado de la UI (`src/domain`, `src/lib`), funciones puras y deterministas.
- Zod en todas las fronteras de entrada: config de rutina, id de músculo leído del DOM (`BodyMapSvg.tsx:78`) y tema.
- Las pruebas cubren bien el dominio, la geometría (límites, valores finitos, cobertura de los 36 dibujos), los exportadores (estructura, no descarga real) y los flujos principales de UI.
- La limpieza del commit `609b2d4` es real. Solo quedan exportados algunos **tipos** que se usan dentro de su propio archivo (`Bend`, `Limb`, `Skeleton`, `MovementPattern`, `RoutineCatalogEntry`…), lo cual es inofensivo.

### Hallazgos de calidad
1. **La animación salta de golpe en 17 de 36 ejercicios** [C, numérico]. `lerpPose` interpola posiciones, pero el sentido de doblado (`nearElbow`, `nearKnee`…) cambia de golpe en t = 0,5 (`src/lib/pose-figure/interpolate.ts:75-78`). Hay 20 transiciones en las que ese sentido difiere entre dos poses consecutivas. En ellas, el codo o la rodilla saltan **21–34 unidades** en un lienzo de 200 (≈10–17 % del ancho) en un solo fotograma. Afecta a strict press, Z-press, gorilla row, crush curl, bottoms-up curl, deadbug pullover, halo, floor press (simple y doble), remo a una mano, renegade row, clean, clean and press, thruster y push press. Los tests no lo detectan porque solo comprueban que las poses estén dentro del lienzo y sean finitas, no que el movimiento sea continuo. No lo he verificado a ojo en pantalla.
2. **6 poses tienen objetivos fuera del alcance del brazo** [C]: `kb-turkish-getup[4]`, `kb-one-arm-swing[0,1]`, `kb-rdl[1]`, `kb-single-leg-rdl[1]` (40,2 frente a un máximo de 33) y `kb-windmill[1]`. El solver estira el brazo y la mano se queda corta del punto previsto. Visualmente es menor, pero indica que la pose no se dibuja como se diseñó.
3. **Campo numérico de minutos** (`RoutineConfigurator.tsx:54-57, 258`): al borrar el campo, `Number("")` da 0 y se fija en 1 de inmediato. Si el usuario borra y teclea "3", obtiene "13". Es un fallo de UX pequeño [C, por lectura de código].
4. **Sincronización del tema entre pestañas inoperante** (`ThemeToggle.tsx:14`): escucha `storage`, pero `getClientTheme` lee la clase del `<html>`, que no cambia en la otra pestaña. Es código muerto y no causa daño [C, por lectura de código].
5. **Mensaje de exportación obsoleto**: "PDF descargado: …" sigue visible después de cambiar la rutina (`RoutineViewer.tsx:223`). Es cosmético.
6. Archivos grandes: `routine-generator.ts` (870 líneas) y `poses.ts` (611, datos). Se pueden mantener, pero el generador se beneficiaría de dividirse por familia (división, formato, libre).

### Qué no cubren las pruebas
- La **descarga real** de PDF y Excel y sus ramas de error en la UI (`RoutineViewer.tsx:148-178`).
- La **persistencia del tema** (`localStorage` y el script de `layout.tsx`).
- `PoseAnimation` (bucle rAF e IntersectionObserver) y la **continuidad** de la animación (ver hallazgo 1).
- El arrastre táctil del mapa muscular (`handlePointerMove`).
- La **CSP**: no hay ninguna prueba que compruebe que el HTML exportado lleva la meta CSP ni que la app hidrata bajo ella. Lo comprobé a mano en producción (ver §4).
- No hay medición de cobertura, ni pruebas E2E (Playwright), ni accesibilidad automatizada (axe).

## 4. Seguridad

Contexto: sitio 100 % estático, sin backend, sin cookies, sin formularios que envíen datos y sin contenido de terceros renderizado. La única entrada externa es `location.hash`, que se reduce a un enum (`use-hash-mode.ts:8-10`). `localStorage` solo guarda `"light"`/`"dark"`, validado con Zod al escribir y comparado de forma estricta al leer (`layout.tsx:54-56`). Los PDF y Excel se generan con datos estáticos del catálogo, sin texto libre del usuario, así que no hay riesgo de inyección de fórmulas. El único enlace externo (YouTube) usa `encodeURIComponent` y `rel="noopener noreferrer"` (`exercise-media.ts`, `ExerciseCard.tsx:99-102`).

| # | Hallazgo | Severidad | Estado | Evidencia |
|---|---|---|---|---|
| S1 | CSP por `<meta>` solo en producción | Mejora | Corregido | `curl` a producción: la meta está presente. En el navegador la app hidrata y **no hay mensajes en consola** en ningún modo ni con la animación activa [C] |
| S2 | La CSP permite `'unsafe-inline'` en scripts y estilos | Baja | Aceptado | Lo exige la hidratación de Next en export estático. El impacto real es bajo porque no hay vector de XSS identificado (no se renderiza contenido externo) |
| S3 | **La meta CSP aparece después de 7 `<script src>` y de la hoja CSS** (byte 1539 del HTML) | Baja | Pendiente (nuevo) | Una CSP en `<meta>` solo rige lo que viene después. Esos recursos son del propio origen, así que hoy no hay impacto, pero la política no cubre todo el documento. Next coloca sus scripts antes del contenido de `<head>`, lo cual limita el arreglo [C] |
| S4 | Sin `X-Frame-Options` ni `frame-ancestors` (clickjacking) | Baja | Aceptado | GitHub Pages no permite cabeceras. El impacto es bajo porque no hay acciones sensibles que secuestrar [C: cabeceras con `curl -I`] |
| S5 | HTTPS forzado y HSTS | — | Correcto | `strict-transport-security: max-age=31556952`, HTTP→301, `https_enforced: true` [C] |
| S6 | Meta `referrer` `strict-origin-when-cross-origin` | — | Correcto | Presente en el HTML de producción [C] |
| S7 | Workflow con permisos mínimos | — | Correcto | `contents: read` global, `pages`/`id-token: write` solo en `deploy`, `persist-credentials: false`; permisos por defecto del repo `read`, Actions no puede aprobar PR [C] |
| S8 | Acciones fijadas por SHA | — | Correcto | Los 4 SHA coinciden exactamente con los tags `checkout@v4`, `setup-node@v4`, `upload-pages-artifact@v3` y `deploy-pages@v4` (consultado en la API de GitHub) [C] |
| S9 | Puerta `npm audit --omit=dev --audit-level=high` | Mejora | Corregido | Pasa hoy. Ojo: también depende de la disponibilidad del registro npm, así que una caída de npm bloquearía un despliegue |
| S10 | 4 avisos **moderados**: write-excel-file → archiver-node → minimatch / readdir-glob | Baja | Aceptado | `npm audit` lo confirma. En el bundle de producción no aparecen `archiver-node`, `readdir-glob` ni `minimatch`, y la única coincidencia de "archiver" es `ia_archiver` (lista de bots de Next) [C]. Matiz: el "arreglo" de npm no es subir de versión mayor, sino **bajar a 4.1.1**, una versión anterior de la misma rama 4.x que npm marca como *breaking* por quedar fuera de `^4.1.13`. No aplicarlo es correcto |
| S11 | **Alertas de Dependabot desactivadas** (no solo las *security updates*) | Media | Pendiente | `GET /vulnerability-alerts` → 404 y `GET /dependabot/alerts` → 403 "Dependabot alerts are disabled" [C]. Contradice en parte lo que se me dijo: `dependabot.yml` solo abre PR de **versión** semanales. Sin alertas, nadie se entera de una vulnerabilidad nueva hasta que falle el CI en un push |
| S12 | **El CI no se ejecuta en los pull requests** | Media | Pendiente (nuevo) | El workflow solo se dispara con `push` a `main`. Los 6 PR de Dependabot abiertos (TypeScript 7, ESLint 10, checkout v7, setup-node v7, upload-pages-artifact v5, deploy-pages v5, todos mayores) tienen "no checks reported" [C]. Para validar uno hay que fusionarlo a ciegas |
| S13 | `main` sin protección | Media | Aceptado / pendiente | `Branch not protected` [C]. Sumado a S12, cualquier push o merge va directo a producción, aunque el job `build` impide desplegar si fallan tsc, lint, tests o audit. El entorno `github-pages` sí limita los despliegues a `main` [C] |
| S14 | Secretos | — | Correcto | Secret scanning y push protection activos [C]. Búsqueda de patrones (`ghp_`, `AKIA`, claves privadas, `sk-`) en todo el historial: sin coincidencias reales, solo texto de documentación de los skills [C] |
| S15 | Historial con `.agents/` (decenas de archivos), `AGENTS.md`, `GEMINI.md`, `skills-lock.json` y 32 fotos JPG | Informativa | Aceptado | [C] Corrección a lo que se me dijo: las fotos **no** son del primer commit. Entraron en `45e542c` (free-exercise-db) y se retiraron en `377cabc`. Su licencia sería de dominio público (Unlicense) [S, no verificado], así que el riesgo es de tamaño y orden, no legal. Hoy no están en el árbol (`git ls-files`) [C] |
| S16 | `concurrency.cancel-in-progress: true` en el grupo `pages` | Baja | Pendiente | Puede cancelar un despliegue a medio hacer. La plantilla oficial de Pages usa `false` |

## 5. Accesibilidad y rendimiento

### Accesibilidad
Puntos buenos [C]: `lang="es"`, objetivos táctiles de 44 px casi en todas partes, `focus-visible` en los controles, tablist de modos con flechas y `tabIndex` itinerante (`ModeTabs.tsx`), carrusel como radiogroup accesible, regiones musculares con `role="button"`, `aria-pressed` y Enter/Espacio, contador de resultados con `role="status"`, aviso "(se abre en una pestaña nueva)" en el enlace externo y SVG con `role="img"` y `aria-label` descriptivo. `prefers-reduced-motion` se respeta tanto en CSS (`globals.css:68-76`) como en la autoanimación.

Problemas:
1. **Contraste del rojo de acento por debajo de WCAG AA** [C, calculado]. `#E62E2D` sobre blanco da 4,38:1, sobre `#F2F3F5` 3,95:1, sobre `#16181D` 4,05:1 y sobre `#0D0E10` 4,41:1. El texto blanco de los botones rojos ("Exportar PDF", pestaña activa, día activo) también queda en 4,38:1. El rojo se usa en 17 sitios como color de texto pequeño (`text-xs`/`text-[11px]`), incluido el aviso de error `role="alert"` (`RoutineConfigurator.tsx:146`). AA exige 4,5:1.
2. **El modo Ejercicios no tiene `<h1>`** [C en producción: `h1: []`]. Solo hay h1 en `PlannerView.tsx:35`.
3. **Las pestañas de días están incompletas** (`RoutineViewer.tsx:251-290`): usan `role="tab"`, pero no hay `tabpanel`, ni `aria-controls`, ni navegación con flechas, ni `tabIndex` itinerante. Para un lector de pantalla promete un patrón que no cumple. Sería más honesto usar botones con `aria-pressed`.
4. **`touch-none` en el SVG del cuerpo** (`BodyMapSvg.tsx:240, 348`): en el móvil, si el dedo empieza a arrastrar sobre la figura (210 px de ancho), la página no se desplaza [S, inferido del código, no probado en un dispositivo].
5. Las regiones musculares usan `focus:outline-none` y se apoyan en el estilo de *hover* para marcar el foco. Funciona, pero el indicador depende solo del color.
6. Con "reducir movimiento" activo, el interruptor global puede marcar "Animación: ON" sin que nada se anime. Hay un texto que lo explica (`ExerciseCatalog.tsx:117-122`), así que es aceptable.

### Rendimiento [C, medido en producción]
- JS inicial: 7 chunks de ≈1,20 MB sin comprimir y **≈350 KB gzip**, más 112 KB de polyfills (solo `nomodule`). CSS: 36,6 KB (6,1 KB gzip). Transferencia total medida en el navegador: ≈478 KB.
- **jsPDF (≈104 KB gzip) y write-excel-file + autotable van en la carga inicial**, porque `RoutineViewer.tsx:14-15` los importa de forma estática, aunque solo se usan al pulsar "Exportar". Pasarlos a `import()` dinámico ahorraría aproximadamente un 30–40 % del JS inicial [S, estimación]. html2canvas, dompurify y canvg sí quedan en chunks diferidos, que nunca se cargan.
- Animación: un `setState` por fotograma por tarjeta visible, que vuelve a renderizar el SVG con React. Está mitigado con IntersectionObserver. Con las 36 tarjetas animadas, solo cuestan las visibles (2–4). Es aceptable.

## 6. Limitaciones conocidas y riesgos residuales

- **Plataforma**: GitHub Pages no permite cabeceras propias (sin `frame-ancestors`, sin `X-Content-Type-Options` propio, CSP solo por meta).
- **CSP débil por diseño** (`'unsafe-inline'`). Hoy no importa porque no hay entrada que se renderice como HTML; pasaría a importar si en el futuro se añade contenido de usuario o de terceros.
- **Dependencias**: 4 avisos moderados aceptados que no llegan al navegador. 6 PR mayores de Dependabot pendientes sin CI. Los de `upload-pages-artifact` y `deploy-pages` deben actualizarse juntos [S].
- **Historial**: archivos de agentes y fotos antiguas. Limpiarlo exige `git filter-repo` y force-push, y no aporta seguridad (no hay secretos).
- **Contenido**: los pictogramas no los ha validado un entrenador y tienen discontinuidades visibles (§3.1). Los vídeos son búsquedas de YouTube, no vídeos concretos (`exercise-media.ts:8-9`), y su resultado puede cambiar. Ningún ejercicio tiene `videoId` curado.
- **Exportación en producción**: no la probé haciendo clic (habría descargado un archivo). Usa Blob y un enlace de descarga, que la CSP no restringe [S]. La generación sí está cubierta por los tests unitarios.

## 7. Recomendaciones priorizadas

| # | Recomendación | Por qué | Esfuerzo |
|---|---|---|---|
| 1 | Activar las **alertas de Dependabot** (y opcionalmente las *security updates*) en Settings → Code security | S11: hoy nadie recibe avisos de vulnerabilidades nuevas | 5 min |
| 2 | Añadir `pull_request:` al workflow, con un job de verificación sin `deploy`, y proteger `main` exigiendo ese check | S12 y S13: validar los PR de Dependabot antes de fusionarlos | 30 min |
| 3 | Arreglar el salto de la animación: interpolar el codo y la rodilla de forma continua (resolver la IK con ambos sentidos y mezclar las articulaciones, o igualar el `bend` entre fases) y añadir un test de continuidad (desplazamiento máximo por paso pequeño de t) | §3.1: 17 ejercicios con un salto visible | 2–4 h |
| 4 | Oscurecer el rojo de acento para texto pequeño (p. ej. `#C81E1E`, ≈5,6:1 sobre blanco) o usar un token aparte para texto | §5.1: fallo de contraste AA | 1 h |
| 5 | Cargar jsPDF y write-excel-file con `import()` dinámico dentro de los manejadores de exportación | ≈100 KB gzip menos en la carga inicial | 30 min |
| 6 | Arreglos de accesibilidad: `h1` (o `sr-only`) en el modo Ejercicios, pestañas de días como botones `aria-pressed` o patrón completo de tabs, y revisar `touch-none` en móvil | §5.2–5.4 | 1–2 h |
| 7 | Revisar los PR mayores de Dependabot uno a uno con CI (TS 7, ESLint 10, acciones v5/v7, moviendo juntas las de Pages) y poner `cancel-in-progress: false` | S12, S16 | 1–2 h |
| 8 | Ampliar las pruebas: E2E mínimo con Playwright contra `out/` (hidratación bajo CSP, descarga de PDF/Excel, ausencia de errores en consola) y axe; renombrar `vitest.config.ts` a `.mts` | Cubrir lo que hoy solo se comprobó a mano | 3–4 h |
