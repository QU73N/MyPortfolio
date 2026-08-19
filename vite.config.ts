import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
// The `.ts` extension is required: this file is checked under
// `tsconfig.node.json`, whose `nodenext` resolution wants explicit extensions
// (`allowImportingTsExtensions` is what makes the TS form legal).
import { seo, site, socials } from './src/config/identity.ts'

/**
 * Injects identity metadata into `index.html`, and emits `robots.txt` and
 * `sitemap.xml` from the same values.
 *
 * `index.html` used to spell out the canonical origin in five places by hand.
 * Four of them said `acemorgado.vercel.app` while `config/site.ts` said
 * `acemorgado.netlify.app`, so the deployed site advertised a canonical URL and
 * an `og:image` on a domain it was not served from — crawlers and link previews
 * both followed the wrong one. Now there is one literal, in `identity.ts`, and
 * the HTML carries placeholders.
 *
 * The origin is normalised without a trailing slash so every joined path below
 * produces exactly one.
 */
function siteMetadata(): Plugin {
  const origin = site.url.replace(/\/+$/, '')

  const replacements: Record<string, string> = {
    SITE_URL: `${origin}/`,
    SITE_ORIGIN: origin,
    SITE_NAME: site.name,
    SITE_ROLE: site.role,
    SITE_TITLE: `${site.name} — ${site.role}`,
    SITE_DESCRIPTION: seo.description,
    SITE_TAGLINE: site.tagline,
    SITE_OG_IMAGE: `${origin}/og.jpg`,
    SITE_LOCALITY: site.addressLocality,
    SITE_COUNTRY: site.addressCountry,
    // JSON.stringify so the JSON-LD stays valid whatever the arrays contain.
    SITE_SAME_AS: JSON.stringify(
      socials.filter((social) => social.href.startsWith('http')).map((social) => social.href),
    ),
    SITE_KNOWS_ABOUT: JSON.stringify(seo.knowsAbout),
  }

  return {
    name: 'site-metadata',

    transformIndexHtml: {
      // `pre` so the placeholders are gone before any other plugin reads the HTML.
      order: 'pre',
      handler(html) {
        // `{{NAME}}` rather than `%NAME%`: Vite reserves the percent form for its
        // own env substitution and warns about tokens it cannot resolve.
        return html.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
          const value = replacements[key]
          if (value === undefined) {
            // Fail the build rather than silently shipping an empty meta tag.
            throw new Error(`Unknown metadata placeholder {{${key}}} in index.html`)
          }
          return value
        })
      },
    },

    generateBundle() {
      // Emitted here rather than committed to `public/` so the origin cannot
      // drift from `identity.ts`, and so `robots.txt` always points at a sitemap
      // that exists.
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: [
          'User-agent: *',
          'Allow: /',
          '',
          `Sitemap: ${origin}/sitemap.xml`,
          '',
        ].join('\n'),
      })

      // A single-page site with in-page anchors has exactly one indexable URL.
      // Listing `#about` and friends as separate <url> entries would be telling
      // a crawler about pages that do not exist.
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          '  <url>',
          `    <loc>${origin}/</loc>`,
          '    <changefreq>monthly</changefreq>',
          '    <priority>1.0</priority>',
          '  </url>',
          '</urlset>',
          '',
        ].join('\n'),
      })
    },
  }
}

/**
 * Preloads the hero portrait.
 *
 * The portrait is the LCP element, but it is imported by `Hero.tsx` rather than
 * written into the HTML, so the browser's preload scanner cannot see it: the
 * fetch only starts after the JS bundle has downloaded, parsed, and rendered.
 * `fetchPriority="high"` on the tag helps only once that discovery has happened.
 *
 * The hashed filename is not knowable until the bundle exists, which is why this
 * runs at `post` and reads it out of the emitted bundle instead of hardcoding a
 * path. AVIF is the format preloaded because it is what `<picture>` serves to
 * anything modern; `type` lets a browser without AVIF support ignore the hint
 * rather than download a file it will not use.
 */
function preloadHeroPortrait(): Plugin {
  return {
    name: 'preload-hero-portrait',
    apply: 'build',

    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const asset = Object.keys(ctx.bundle ?? {}).find(
          (name) => /^assets\/ace-/.test(name) && name.endsWith('.avif'),
        )

        // Silence would turn a renamed portrait into a quiet performance
        // regression, so fail loudly instead. This plugin only runs on build,
        // where an unresolvable LCP preload is worth stopping for.
        if (!asset) {
          throw new Error(
            'preload-hero-portrait: no assets/ace-*.avif in the bundle. ' +
              'If the portrait was renamed, update the pattern in vite.config.ts.',
          )
        }

        return html.replace(
          '</head>',
          `  <link rel="preload" as="image" href="${ctx.path.replace(/index\.html$/, '')}${asset}" type="image/avif" fetchpriority="high" />\n  </head>`,
        )
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), siteMetadata(), preloadHeroPortrait()],
})
