# The language of love — a cinematic 3D typographic flower

## Una flor especial para ti

Esta adaptación conserva la flor y su secuencia original y añade una bienvenida, una dedicatoria al final, repetición y música opcional. El nombre de la persona, los textos, los colores de la interfaz, la ruta del audio y su volumen se editan en `src/config/giftConfig.js`. La firma provisional es «Con cariño, Fritz.»; revísala junto con los demás mensajes antes de compartir.

Para añadir música, coloca un archivo que tengas derecho a compartir en `public/` y escribe su nombre relativo en `musicFile`, por ejemplo `musica.mp3`. Déjalo vacío para una experiencia silenciosa. La música comienza tras pulsar el botón y se puede silenciar; algunos navegadores pueden impedir su reproducción. No se incluye ninguna pista.

En dispositivos más pequeños se reduce la densidad de palabras, las partículas, la resolución del reflejo y la densidad de píxeles. Si WebGL no está disponible o falla la preparación, se muestra una ilustración ligera y la dedicatoria.

### Ejecutar y publicar

1. Desde esta carpeta ejecuta `npm ci` y `npm run dev`. Para comprobar la compilación, ejecuta `npm run build` y `npm run preview`.
2. Integra el **contenido de esta carpeta como raíz** del repositorio existente `Fritzi-FY/Para_Ti`, conservando su historial y los archivos ajenos al proyecto. No incluyas `node_modules` ni `dist`.
3. Sube los cambios a la rama `main`. En Settings → Pages, selecciona **GitHub Actions** como origen. El flujo incluido compila y publica el sitio en cada cambio a `main`.
4. Cuando termine el flujo, visita `https://fritzi-fy.github.io/Para_Ti/` y comprueba la versión publicada. Si usas otro nombre de repositorio, cambia `base` en `vite.config.js`.

### Créditos y licencias

Basado en [creative-code-reels](https://github.com/Argupta99/creative-code-reels), creado por **Arpita Tech AI**. Su `package.json` declara ISC y el README invita a reutilizar o mezclar el código. Las condiciones de ISC requieren conservar el aviso de permiso y cualquier aviso de copyright existente. Los archivos de fuentes Cormorant y Noto se distribuyen bajo SIL Open Font License 1.1: sus avisos identificados en los metadatos están en `THIRD_PARTY_NOTICES.md` y el texto íntegro en `OFL.txt`; ambos se incluyen también en `public/licenses/`. Los archivos `lw-*` son subconjuntos de fuentes y `quote.woff` es Cormorant Garamond Medium Italic. Las dependencias mantienen sus propias licencias.

A peony-rose drawn entirely with sentences that mean "I love you" in 117 languages, each in its native script.
About 23,000 sentences gather out of the dark. They form a tiny closed bud, which rises on a growing stem and opens layer by layer into a full bloom above a glossy black mirror. The whole sequence takes about 30 seconds.

There is no flower mesh anywhere. Every petal, sepal, leaf, the stem and the spiral centre are sentence quads. The parametric surfaces in `src/utils/petalCoordinates.js` only tell sentences where to stand and are never rendered. Remove the text and nothing remains.

## Run

```bash
npm start              # installs, then starts Vite and opens the browser
npm run dev            # dev server only
npm run build:single   # one self-contained HTML file in dist-single/
```

After the 30-second sequence you can drag to orbit and scroll to zoom; use the on-screen button to replay.
Dev-only URL helpers: `?seek=18&pause` freezes a moment, and `&view=radius,azimuth,elevation,targetY` sets the camera.

## Structure

```
src/
  App.jsx                         fonts -> atlas -> flower guides -> <Experience>
  components/
    Experience.jsx                scene, lights, fog, post-processing, master timeline
    TypographyFlower.jsx          all sentences: one instanced geometry, 2 draw calls
    ReflectiveFloor.jsx           real planar reflection (drei MeshReflectorMaterial) + contact shadows
    ParticleSystem.jsx            fine floating light motes
    CameraController.jsx          scripted cinematography, then OrbitControls
  animations/growthTimeline.js    the 30 s GSAP timeline (flower + camera in one)
  shaders/wordShaders.js          flight, assembly, unfolding, bending, growth, sway, lighting
  utils/
    languageData.json             117 verified translations
    petalCoordinates.js           invisible guides: stem, leaves, sepals, 72 phyllotaxis petals, spiral centre
    typographyPlacement.js        lays sentences end-to-end along guide lines, packs GPU attributes
    textAtlas.js / fonts.js       shaped multilingual glyph atlas from subsetted Noto fonts
tools/build_fonts.py              re-subsets fonts after editing languageData.json
```

### Timeline
| s | What happens |
|---|---|
| 0–5 | A tiny closed bud of sentences appears on a short stem |
| 5–10 | The bud grows and rises, sepals and leaves form, the camera follows |
| 10–16 | Outer petals unfold one at a time |
| 16–23 | Inner petals assemble and bloom, and the spiral centre closes in |
| 23–27 | Full bloom settles and starts a gentle sway |
| 27–30 | The camera pulls back to reveal the flower and its reflection, then hands over to free orbit |

### Why not troika-three-text for the sentences
troika doesn't apply full OpenType shaping to Indic and Southeast Asian scripts, so Hindi, Bengali, Tamil, Telugu, Khmer, Burmese and others would render incorrectly. Each sentence is shaped once by the browser into a texture atlas. It is then drawn as a real 3D quad, bent onto its guide surface, which keeps every script correct and the whole flower to two draw calls.

## Tuning
- Petal count, shape and opening: the `NP` loop in `petalCoordinates.js` (`phi` / `bend` are bud→bloom angles)
- Density: `buildFlower(..., { density })` in `App.jsx` (phones use 0.6 automatically)
- Timing and camera: `growthTimeline.js`
- Mirror: `ReflectiveFloor.jsx` (`mixStrength`, `blur`, `mixBlur`)
