# CLAUDE.md

Portfolio site for Michael Kelley, a director/cinematographer. A single-page Svelte 5 app whose content all comes from Sanity.

## Stack

- Svelte 5 (runes) + Vite 8 + TypeScript. **Not SvelteKit**: there's no router, no SSR, and no `+page` files. `src/main.ts` mounts `App.svelte` into `index.html`.
- Write Svelte 5 syntax: `$props()`, `$state()`, `$derived()`, `onclick={...}`, snippets. Don't use `export let`, `on:click`, `<slot>`, or `svelte/store`.
- Styling is plain CSS. Component `<style>` blocks use native CSS nesting. Global styles and the color tokens (`--background-color`, `--text-color`) live in `src/app.css`.
- `index.html` loads Bootstrap 5 CSS, Font Awesome 5, and the Typekit font (`minion-pro`) from CDNs. Only Bootstrap's grid and utility classes are used (`row`, `col-*`, `d-flex`, …), never its JS. The `.container` in `App.svelte` is Bootstrap's, so it has breakpoint max-widths.
- Use npm (CI runs `npm ci`). Ignore any `deno.lock`.
- Keep TypeScript on 6.x: svelte-check doesn't support TypeScript 7 yet (its peer range is `^5 || ^6`).

## Commands

- `npm run dev`: dev server on port 5173, reading live production content. Keep that port: Sanity's CORS allowlist only includes `http://localhost:5173` and the production domain. Any other port, including `npm run preview` on 4173, loads no content.
- `npm run check`: svelte-check + tsc. Run it after every change.
- `npm run build`: production build to `dist/`.

- `npm test` runs the Vimeo URL tests with Node's built-in test runner. For visual changes, look at the page in a browser at both desktop and phone widths.

## How the page is assembled

1. `App.svelte` fetches the Sanity `page` doc with slug `/`. Its `sections` are references, resolved only to `{ _id, _type }`.
2. Each `_type` maps by convention to `src/lib/sections/<PascalCaseType>.svelte` (`sectionVideoHero` → `SectionVideoHero.svelte`) through `import.meta.glob` and `resolveComponent` in `src/lib/utils.ts`. Each section is rendered inside `<section id="<kebab-case-type>">`.
3. Each section component gets `_id` as a prop and fetches its own data with a `SanityService` method (`src/lib/sanity-client.ts`). It holds the returned promise in `$derived` (not `$state`, which only captures the first prop value) and renders it with `{#await}`.

To add a section type:

1. Add the schema in the Studio repo.
2. Add the section to the page in Sanity.
3. Create `src/lib/sections/SectionFoo.svelte`.
4. Add a `getSectionFoo` query to `SanityService` if the section needs dereferenced fields.

The nav menu is a Sanity `menu` doc whose items reference section docs. Each link is `#<kebab-case-type>`, so anchors depend on the section's `_type`.

## Global state and overlays

`globalState.overlay` in `src/lib/state.svelte.ts` holds `'menu'`, `'reel'`, `{ slug }` or `null`. `Overlay.svelte` uses a native modal dialog. `Video.svelte` renders both reel and project players. Contact actions appear inline.

The Contact menu entry in Sanity points to the portrait. `Menu.svelte` maps it to the contact section.

`fadeInOnScroll` (`src/lib/actions/`) is a Svelte action used on most section content. It toggles the `.hidden`/`.unhidden` classes from `app.css`.

## Sanity

- Project `8fwxmm43`, dataset `production`, served from the public CDN. This app only reads, with no token. There is no `dev` dataset.
- Schemas live in the Studio repo at `../studio-michaelkelleyfilm-cms` (`schemaTypes/`). Check field names there before using them. GROQ silently returns `null` for a misspelled field (for example, social links have `platform`, not `name`).
- To inspect live content, query GROQ over HTTP:
  ```sh
  curl -sG https://8fwxmm43.apicdn.sanity.io/v2024-09-18/data/query/production \
    --data-urlencode 'query=*[_type == "project"]{name, url, "slug": slug.current}'
  ```
- Build image URLs with `client.urlFor(image).width(…).auto('format').url()`. Never use raw asset URLs; the originals can be several MB.
- Pass Vimeo share and player URLs through `vimeoLinks()` in `utils.ts` to preserve privacy parameters and build the player and watch links.
- The mobile preview and poster in `public/hero-*` match the Sanity filename in `SectionVideoHero.svelte`. After replacing the source video, regenerate both files and update that filename. Until then the site falls back to the new Sanity URL.
- Michael edits copy, projects, and ordering in the Studio. Prefer content changes there over hardcoding them here.

## Deployment

Every push to `main` deploys to GitHub Pages (michaelkelleyfilm.com) through `.github/workflows/deploy.yml`. Use `/?project=slug` for project links because the host has no SPA fallback.
