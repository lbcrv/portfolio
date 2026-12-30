# Portfolio

Personal site of Luis Enrique Bustamante. Static Astro site, deployed as a Cloudflare Worker with static assets.

## Running it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

## Editing

- Case study: `src/components/CaseStudy.astro`.
- Hero, About and Contact: `src/pages/index.astro`. Name, email and GitHub link: `src/data/site.ts`.
- Colours, type and shared rules: `src/styles/global.css`. Everything else is styled in its component.

## The landscape

`src/components/Landscape.astro` draws the mountains from the GitHub profile banner, kept in `src/assets/tegucigalpa.svg`. At build time `src/lib/landscape.ts` reads the contour lines out of that file, drops the parts hidden behind nearer ranges and writes them back in a compact form. Replace the SVG with a new export of the banner and the site follows.

- `<Landscape />` is the full scene. `<Landscape variant="footer" />` is the mirrored, dimmer pair of ranges.
- `src/components/Slope.astro` draws single contours of the far range across the page. The case study hangs its text on them, and the numbers in `CaseStudy.astro` (`--on`, `--under`) say where each ridge sits. If you change which contours a layer uses, measure those again.
- Movement is CSS on whole layers (transform and opacity), so nothing is repainted while it runs. `src/scripts/motion.ts` adds pointer parallax and the pause button, and stops the animation while a landscape is off screen.
- With `prefers-reduced-motion`, everything stands still.

## Deploying on Cloudflare

Deployed as a static-assets Worker connected to this repo (Workers Builds). Every push to `main` builds and deploys.

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (config in `wrangler.jsonc`; the Worker name must match the Cloudflare project name)
- Node version comes from `.node-version`.
- Security headers and caching rules are in `public/_headers`. The Content-Security-Policy allows no inline scripts or styles (including `style` attributes), so any future script, analytics or embed needs its source added there. On a custom domain, turn off Cloudflare's Email Address Obfuscation or allow its script, otherwise the email link breaks.
