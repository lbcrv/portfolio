import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://lbcrv.luisenbcarva.workers.dev',
  // Never inline the client script either, for the same reason.
  vite: { build: { assetsInlineLimit: 0 } },
  build: {
    // Always ship CSS as files so the Content-Security-Policy in public/_headers
    // can stay strict (no 'unsafe-inline').
    inlineStylesheets: 'never',
  },
});
