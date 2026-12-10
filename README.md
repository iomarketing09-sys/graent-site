# Sitio web GRAENT S.A. de C.V. — esqueleto

**Fecha:** 10 dic 2026
**Base:** `../definicion-sitio-graent-2026-12-10.md` y `../junta-graent-2026-12-10.md`
**Stack:** sitio estático HTML/CSS/JS, sin framework. Repo propuesto: `iomarketing09-sys/graent-site` · Hosting: Cloudflare Pages (proyecto nuevo, dominio propio se conecta después de comprarlo).
**Estado:** esqueleto local. NO subir a GitHub todavía (eso lo hace Fernando).

## Cómo verlo

Servidor local (desde esta carpeta):

```bash
cd ~/workspace/graent/site
python3 -m http.server 8000
# abrir http://localhost:8000/
```

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Inicio en español (héroe, servicios, proceso, caso, territorio, galería, otros servicios, límites, formulario) |
| `en/index.html` | Inicio en inglés (misma estructura) |
| `es/perforacion.html` | Perforación de pozos nuevos (ES) |
| `es/rehabilitacion.html` | Rehabilitación de pozos (ES) |
| `es/geofisica.html` | Estudios geofísicos ERT (ES) |
| `en/drilling.html` | New well drilling (EN) |
| `en/rehabilitation.html` | Well rehabilitation (EN) |
| `en/geophysics.html` | Geophysical surveys ERT (EN) |
| `es/caso-el-camaron.html` | Caso El Camarón (ES, con tablas de partidas y pagos) |
| `en/case-el-camaron.html` | El Camarón Case (EN) |
| `assets/styles.css` | Todo el diseño (un solo archivo) |
| `assets/main.js` | Reveal al desplazar, medición, validación y envío del formulario |
| `assets/logo-graent.png` | Logo oficial transparente, descargado de Drive (Brand Kit - Graent) |

## Diseño

Estilo Fervo + brand kit Graent: terra-cotta `#C16140`, Slate Green `#6A766A`, Charcoal `#4C4C4D`, Sandstone Beige `#D4B394`. Héroe a sangre con overlay carbón (sin foto de stock: hoy es degradado carbón + titular). Titulares en Barlow Condensed, cuerpo en Inter (Google Fonts, con fallback a sistema).

**Decisión de diseño (10 dic 2026):** el logo oficial es oscuro (texto café sobre transparente), así que el encabezado es claro (crema) y la banda carbón va en la tira de prueba y en el pie. Un logo oscuro sobre encabezado carbón no se leería.

## Pendientes (marcados en el código con PENDIENTE)

1. **Dominio propio** — se compra DESPUÉS de definir el sitio (decisión de Fernando, 10 dic 2026).
2. **Video del héroe** — el bloque `<video>` está comentado en el héroe de ambas portadas. Cuando llegue el archivo: subirlo como `assets/video-hero.mp4` (15–30 s, horizontal, sin música) y descomentar el bloque.
3. **Fotos y videos de la galería** — los 10 espacios están etiquetados (retícula con nombre de la foto y qué muestra, según la junta §5). Mínimo para lanzar: 1 video de héroe + 6 fotos. No hay fotos de stock.
4. **ID de Formspree** — el formulario apunta a `https://formspree.io/f/PENDIENTE-GRAENT`. Sustituir por el ID real cuando se cree. Mientras tanto, `main.js` simula el envío en local (confirmación con folio funciona igual). También falta definir **qué correo de la oficina recibe** las solicitudes.
5. **GA4 y píxel Meta** — en `main.js`: `GA4_ID = "G-PENDIENTE"` y `PIXEL_ID = "PENDIENTE"`. Sustituir por los IDs reales cuando existan. Sin IDs, los eventos solo se registran en consola.
6. **PDF del currículum rehecho** — el enlace `assets/curriculum-graent.pdf` está listo en el pie, pero el archivo no existe todavía (el currículum se rehace aparte, con el nuevo diseño).
7. **Correo de contacto** — el currículum dice `graent@outlook` (sin dominio completo). Confirmar si es `graent@outlook.com` antes de poner un enlace `mailto:`. Por eso el correo se muestra como texto, no como enlace.
8. **WhatsApp** — el enlace `wa.me/528611125367` usa el teléfono de la oficina (+52 1 861 112 5367). Confirmar que ese número tiene WhatsApp.
9. **Tiempo real de respuesta de la oficina** — la confirmación del formulario no promete ningún plazo hasta que se confirme.
10. **Territorio exacto** — núcleo y extendido más allá de Coahuila/Lamadrid.
11. **Regla de cobro si el pozo no tiene agua** — hoy "No indicado" en la presentación; el sitio dice que está por confirmar.
12. **Inventario de equipo** — sin lista verificada; no va en el sitio hasta tenerla.
13. **Testimonios** — solo con permiso escrito.

## Contenido (solo hechos verificados)

Caso El Camarón (Lamadrid, Coahuila, oct 2026): 2 pozos (12"/70 m y 10"/85 m), PVC cédula 40, grava ¼", aforo 48 h por pozo, bomba 4", columna 85 m, generador, 4 estudios ERT, $657,000 + IVA = $762,120 (3 exhibiciones de $254,040), "Lo no ejecutado no se cobra". Contacto: +52 1 861 112 5367, graent@outlook, FB @graent.sa, RFC GRA1607116W3. 57+ proyectos, 21 clientes, desde 2016.

No se usó nada de la plantilla de Wix Studio (cifras falsas: 48 obras, 282 proyectos, "desde 1968"). La cotización COT-2026-001 no se sigue (decisión de Fernando, 10 dic 2026) y no aparece en el sitio.

## Verificación (10 dic 2026)

- Logo leído como imagen: torre de perforación con remolino de agua, "GRAENT" y el lema bilingüe, PNG transparente 500×500.
- Los 10 HTML verificados por programa: balance de etiquetas OK en los 10; sin texto placeholder visible (sin "lorem", sin cifras de la plantilla de Wix); enlaces ES/EN cruzados correctamente (5 pares); CSS con llaves y paréntesis balanceados (142/142, 173/173); `node --check` de `main.js` OK.
- Los 3 "placeholder" que marca el escáner son los atributos HTML `placeholder="..."` de los campos del formulario, con texto real de ayuda ("Municipio, Coahuila", etc.), no texto de relleno.
- El único "PENDIENTE" fuera de comentarios es la URL del action de Formspree (`.../f/PENDIENTE-GRAENT`), tal como se especificó. Los enlaces a `assets/video-hero.mp4` están dentro del bloque `<video>` comentado y el enlace a `assets/curriculum-graent.pdf` apunta a un archivo aún no existe: ambos son pendientes documentados, no errores.
- Formulario: los 6 IDs y los 8 nombres de campo que usa `main.js` existen en ambas portadas.
