import { statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineConfig, type Plugin, type UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { SITE } from './src/site.config'

/**
 * Analytics from src/site.config.ts, in place of <!--analytics--> in index.html.
 * Google's tag starts with Consent Mode v2 denied (ConsentBanner grants it) and
 * is fetched once the page is idle; Clarity loads only after consent.
 */
function siteHtml(): Plugin {
  const ga = SITE.gaId
    ? `<script>
      addEventListener("load", function () {
        var add = function () {
          var tag = document.createElement("script");
          tag.async = true;
          tag.src = "https://www.googletagmanager.com/gtag/js?id=${SITE.gaId}";
          document.head.appendChild(tag);
        };
        if (window.requestIdleCallback) requestIdleCallback(add, { timeout: 3000 });
        else setTimeout(add, 1500);
      });
      window.dataLayer = window.dataLayer || [];
      function gtag() { dataLayer.push(arguments); }
      gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied", functionality_storage: "granted", security_storage: "granted", wait_for_update: 500 });
      gtag("js", new Date());
      gtag("config", "${SITE.gaId}");
    </script>`
    : ''
  return { name: 'site-html', transformIndexHtml: (html) => html.replace('<!--analytics-->', ga) }
}

/** Serve each built route's own HTML in preview, matching the production host.
 * SPA fallback otherwise supplies Home's snapshot for e.g. /contact. */
function prerenderedRoutes(): Plugin {
  return {
    name: 'prerendered-routes',
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query] = (req.url ?? '').split('?')
        if (path && /^\/[a-z0-9/-]+$/.test(path) && !path.endsWith('/')) {
          const file = join(resolve(server.config.root, server.config.build.outDir), path, 'index.html')
          if (statSync(file, { throwIfNoEntry: false })?.isFile()) req.url = `${path}/index.html${query ? `?${query}` : ''}`
        }
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => {
  const config: UserConfig = { plugins: isSsrBuild ? [react()] : [react(), siteHtml(), prerenderedRoutes()] }

  // Split heavy, rarely-changing vendor code into its own cached chunk.
  // Because the site navigates between routes with full page loads, this lets
  // the browser reuse React + framer-motion across navigations instead of
  // re-downloading the whole bundle each time. Skipped for the SSR build,
  // which must stay a single entry for the prerender step.
  if (!isSsrBuild) {
    config.build = {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              // React gets a chunk of its own, apart from the shared vendor
              // chunk, so an entry that needs only React doesn't download
              // everything every other page uses. The site's pages load
              // both, the same bytes as before in one more request.
              if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react'
              // lenis is dynamically imported post-hydration — keep it out of
              // the eagerly-loaded vendor chunk so it lazy-loads as its own.
              if (id.includes('lenis')) return undefined
              // Same for the background shader, loaded once the page is idle.
              if (id.includes('@paper-design')) return undefined
              if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'motion'
              if (id.includes('lucide-react')) return 'icons'
              return undefined
            }
          },
        },
      },
    }
  }

  return config
})
