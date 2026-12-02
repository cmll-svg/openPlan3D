import nodeAdapter from '@sveltejs/adapter-node';
import vercelAdapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { renderLabAsset } from './tooling/render-lab-asset.ts';
import { catalogAssets } from './tooling/catalog-assets.mjs';
import { browserBaseline } from './tooling/browser-baseline.mjs';

export default defineConfig({
	build: { target: browserBaseline },
	plugins: [
    {
      name: 'require-production-build',
      apply: 'build',
      // `svelte-kit sync` resolves this config as a build without building, so check when a build starts.
      buildStart() {
        if (!this.environment.config.isProduction) {
          throw new Error('Production builds require NODE_ENV=production. Use NPM_CONFIG_INCLUDE=dev to install build tools.');
        }
      },
    },
    renderLabAsset(), catalogAssets(), tailwindcss(),
    // Vercel's build sets its own env var; everywhere else (Firebase App Hosting
    // included) keeps the standalone Node server adapter apphosting.yaml expects.
    sveltekit({ adapter: process.env.VERCEL ? vercelAdapter() : nodeAdapter(), alias: { $lib: 'src/lib' } }),
  ]
});
