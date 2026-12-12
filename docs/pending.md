# Pendientes antes y después del lanzamiento

Lista consolidada de todo lo que falta y que solo tú puedes resolver: textos en borrador, datos
personales, capturas y configuración de Cloudflare, Resend y Turnstile. Cada punto dice dónde está
y cómo cerrarlo. Cuando termines uno, bórralo de esta lista.

`pnpm build` avisa de casi todo esto en la consola: las líneas `[work]`, `[how]`, `[about]` y
`[turnstile-site-key-check]`. Una build sin ninguna de esas líneas es una build sin borradores. En
`pnpm dev` las secciones en borrador llevan una etiqueta «borrador».

## 1. Bloquean el lanzamiento

### Configuración de producción (runbook: `docs/runbooks/start-form.md`)

- [ ] **D1.** `pnpm exec wrangler d1 create cesco-portfolio`, pegar el `database_id` en
      `wrangler.jsonc` (hoy es el marcador `00000000-0000-4000-8000-000000000000`), correr
      `pnpm cf:typegen` y `pnpm db:migrate:remote` antes del primer deploy.
- [ ] **Resend.** Verificar el dominio (DKIM, SPF y opcionalmente DMARC en Cloudflare DNS, nube gris)
      y crear una API key limitada a ese dominio.
- [ ] **Secretos del Worker.** `wrangler secret put` de `RESEND_API_KEY`, `EMAIL_FROM` (remitente
      del dominio verificado), `INQUIRY_TO` (tu bandeja) y `TURNSTILE_SECRET`.
      `TURNSTILE_ALLOW_TEST_SECRET` nunca en producción.
- [ ] **Turnstile: la site key real.** Crear el widget (modo Managed, hostname `cescovalle.com`) y
      poner su site key en `PUBLIC_TURNSTILE_SITE_KEY` del entorno de build (no es secreta, se
      incrusta en el JavaScript del cliente al compilar; la secret key va en `TURNSTILE_SECRET`). Mientras falte, `pnpm build` imprime el
      aviso `[turnstile-site-key-check]` (`src/lib/turnstile-site-key.ts`) y esa build no se debe
      publicar: usa la clave de prueba que siempre pasa. Si el formulario se sirve también desde
      `www.` o un `workers.dev`, añadir el hostname a `TURNSTILE_PRODUCTION_HOSTNAMES` en
      `src/features/start/server/turnstile.ts` y al widget.
- [ ] **Dominio del sitio.** `wrangler.jsonc` no declara rutas ni dominio propio: conectar
      `cescovalle.com` al Worker en el dashboard (Custom Domains) o con `routes`. En el primer
      deploy, revisar también los bindings que el adaptador de Cloudflare añade solo (`SESSION` en
      KV e `IMAGES`); el sitio no usa sesiones.

### Enlaces que hoy no llevan a ningún lado

- [ ] **`checkpoint.cescovalle.com` no resuelve** (NXDOMAIN). `siteConfig.checkpoint`
      (`src/config/site.ts`) lo usan el enlace «Cesco» del pie de página
      (`src/components/common/site-footer.astro`) y la tarjeta «Fuera del código» de Sobre mí
      (`src/features/about/components/outside-card.astro`). Publicar Checkpoint en ese dominio o
      cambiar la URL.
- [ ] **`ui.cescovalle.com` no resuelve.** El caso de Cesco UI no lo enlaza todavía (solo el
      repositorio); cuando exista, añadir `links.live` en `src/content/projects/{es,en}/cesco-ui.mdx`.

## 2. Contenido en borrador

### Casos de estudio (aviso `[work]`, función `reportDrafts`)

Cada caso es `src/content/projects/es/<slug>.mdx` más su gemelo `en/<slug>.mdx`. Para cerrar una
sección: escribir el capítulo, quitar `draft` del `<Chapter … draft>` y quitar su clave de la lista
`draft:` del frontmatter, **en los dos idiomas** (un test unitario exige que coincidan).

| Caso                                      | Claves en `draft`                   | Qué falta                                                                    |
| ----------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------- |
| `checkpoint`                              | `problem`, `outcome`, `screenshots` | El problema en tus palabras, el resultado y capturas reales (ver sección 3). |
| `cesco-ui`                                | `problem`, `outcome`                | El problema y el resultado.                                                  |
| `where-is-the-focus` (Dónde está el foco) | `outcome`                           | El resultado.                                                                |
| `lumen`                                   | `outcome`                           | El resultado (el proyecto sigue `in-progress`; puede esperar a que avance).  |

- [ ] **`status: live` sin URL pública.** `checkpoint`, `cesco-ui` y `where-is-the-focus` dicen
      `status: live`, pero ninguno tiene `links.live`, solo `links.repo`. Publicarlos y añadir
      `links.live`, o cambiar a `status: in-progress` mientras tanto (en ambos idiomas).
- [ ] **«6 laboratorios» en Dónde está el foco.** El hero del propio sitio (repositorio
      `where-is-the-focus`, no este) promete 6 laboratorios y solo existen algunos. Corregirlo allá
      y luego volver a tomar las capturas (sección 3); el texto del caso en este repo no da un número.
- [ ] **Enlace público de Lumen.** El caso enlaza `links.live` a
      `https://lumen-staging.cescovalledev.workers.dev` (el staging). Confirmar que está bien
      mostrarlo en público o quitarlo de `src/content/projects/{es,en}/lumen.mdx`.

### Cómo trabajo (aviso `[how]`)

- [ ] **«Lo que puedes esperar»** (clave `expect` en `src/features/how-i-work/server/drafts.ts`).
      Texto en `src/i18n/messages.ts`, `how.expect` (es y en). Revisarlo, ajustarlo y quitar
      `'expect'` de `howDrafts`.

### Sobre mí (aviso `[about]`)

- [ ] **Biografía** (`bio`) y **trayectoria** (`timeline`) en `src/features/about/server/drafts.ts`.
      Textos en `src/i18n/messages.ts`, `about.bio` y `about.timeline` (es y en). Confirmar fechas
      e hitos y quitar las claves de `aboutDrafts`.
- [ ] **Chips del stack.** Se quitó «React Router», que estaba en el boceto, porque ningún proyecto
      lo usa (`src/features/about/components/about-stack.astro`). Confirmar la lista.

### Formulario de inicio y correos

- [ ] **Textos de los correos.** El aviso al dueño y la confirmación al visitante
      (`src/features/start/server/emails/copy.ts`, es y en) los redactó el agente; no venían en el
      boceto. Revisar asunto, saludo y cierre. La confirmación no debe repetir texto libre del
      visitante (ver el runbook); los snapshots en `tests/unit/start/__snapshots__/` cambian con
      ellos (`pnpm test -u`).
- [ ] **Textos nuevos del formulario** en `src/i18n/messages.ts`, `start` (es y en), que no venían
      en el boceto y redactó el agente. Revisarlos todos:
  - `noscript` (aviso cuando el navegador no tiene JavaScript);
  - `submitError` (fallo al enviar: `title`, `body`, `retry`) y `submitError.rateLimited`
    (demasiados intentos seguidos);
  - los estados de Turnstile en `contact.verification` (`loading`, `error`, `retry`);
  - el enlace `draft.discard` («Descartar borrador») y la etiqueta del campo trampa
    `contact.honeypot` («No escribas aquí», solo la leen lectores de pantalla y bots);
  - en `errors`, los de longitud máxima (`businessTooLong`, `audienceTooLong`, `notesTooLong`,
    `goalTooLong`, `nameTooLong`), `verificationRequired`, `spamDetected` e `invalidCharacters`.

### Otros textos que redactó el agente

- [ ] **Página 404**: `notFound` en `src/i18n/messages.ts` (título, descripción, «Esta página no
      existe.», el párrafo y los dos enlaces), es y en.
- [ ] **Título de los casos**: `project.metaTitle` («{title} · Caso de estudio · Francisco Valle» /
      «… · Case study · …»), el título de pestaña y de buscadores de cada caso.
- [ ] **Pie de la tarjeta Open Graph**: «Trabajo · Cómo trabajo · Sobre mí» y `cescovalle.com`
      (`src/pages/og/[card].astro`). Si cambia, regenerar las imágenes (abajo).

## 3. Datos personales y capturas

- [ ] **Foto, LinkedIn y CV** en `src/config/site.ts`: `photo` (importar la imagen desde
      `src/assets`; sin ella el retrato de Sobre mí muestra solo el brillo de fondo), `linkedin` y
      `cv` (el pie de página los muestra solo cuando existen).
- [ ] **Capturas de Checkpoint.** Hoy son marcadores neutros
      (`src/assets/projects/checkpoint/*.jpg`) porque el sitio no resuelve. Cuando esté publicado:
      `node scripts/capture-screenshots.ts` (los destinos por defecto son los de Checkpoint) y
      quitar `screenshots` del `draft:` de ambos MDX.
- [ ] **Capturas de Cesco UI y Dónde está el foco.** Salen de builds locales porque ninguno está
      publicado. Volver a tomarlas desde el sitio real cuando exista:
      `node scripts/capture-screenshots.ts 'cesco-ui/home=https://ui.cescovalle.com/' …` (ver
      README, «Project screenshots», y los nombres que importa cada MDX en `cover`, `coverDark` y
      `shots`).
- [ ] **Portada de Cesco UI recortada.** En la tarjeta de inicio y en la de Trabajo la captura
      `src/assets/projects/cesco-ui/home-*.jpg` corta la barra lateral por la izquierda. Volver a
      tomarla o elegir un encuadre que muestre la barra completa.
- [ ] **Imágenes Open Graph** (`public/og/og-es.png`, `og-en.png`). Ya están generadas; si cambias
      el titular de la portada o el nombre, regenerarlas con `node scripts/capture-og.ts`.
