// @ts-check
import { defineConfig } from 'astro/config';

// User site: repo "whisksandbakes.github.io", served at the domain root.
// If a custom domain is added later, only `site` needs to change.
export default defineConfig({
  site: 'https://whisksandbakes.github.io',
  base: '/',
});
