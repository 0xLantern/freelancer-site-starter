# Freelancer site starter

A fast personal site for a freelancer: services, pricing, case studies,
articles and a contact form, in English and Arabic.

Vite + React + TypeScript + Tailwind CSS, prerendered to static HTML at build
time. Every page ships with its title, description, canonical link, hreflang
and JSON-LD, plus a sitemap, an RSS feed, `llms.txt` and `robots.txt`.

All names, prices, case studies and articles in this repo are **samples**
("Your Name", "Example Bakery", "Sample Clinic"). Replace them before you
publish. Never publish results, reviews or clients you cannot back up.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # checks, type-check, build, prerender every route
npm run preview      # serve ./dist the way production does
```

## Make it yours

1. **`src/site.config.ts`**: your name, domain, city, time zone, email,
   WhatsApp number, booking link, social links, Formspree form ID, and
   optional Google Analytics and Clarity IDs. Most of the site reads from here.
2. **`src/data/pricing.ts`**: your services and starting prices. Every price on
   the site comes from this file. The currency is `CURRENCY` (set to `"AED"`;
   change it to yours). `npm run check:pricing` fails the build if a price is
   typed anywhere else.
3. **Content** in `src/data/`:
   - `content.ts`: services, case studies, process, packages, FAQs
   - `servicePages.ts`: one page per service
   - `insights.ts`: articles
   - `homeBento.ts`, `portfolioExperience.ts`, `engineeringSkills.json`: home
     and About page blocks
   - Files ending in `Ar` hold the Arabic versions of the same content.
4. **Images** in `public/brand/`: `portrait.svg` (your photo), `og/default.jpg`
   (the 1200 × 630 share image), `icon/` and `favicon/`.
5. **Legal pages** (`src/pages/Legal.tsx`): sample privacy and terms text. Have
   them checked for your country.

## Contact form

The form posts straight to [Formspree](https://formspree.io). Create a form,
then put its ID in `formspreeId` in `src/site.config.ts`. No server needed.

## Arabic

The Arabic pages live under `/ar` and render right to left. The sample Arabic
is Modern Standard Arabic and needs review by a native speaker before you
publish. Brand and tool names stay in Latin script.

## Checks

`npm run build` runs these in order and stops at the first failure:

- `check:pricing`: prices come only from `pricing.ts`; case-study links resolve
- `tsc -b`: type-check
- `check:seo`: every route has a title, description, canonical, one `h1`, a
  share image and valid JSON-LD
- `check:words`: words you never want published. Add them to `RULES` in
  `scripts/check-sensitive.mjs`. It also counts the sample content still left.

## Deploy

The output in `dist/` is static, so any host works. `vercel.json` sets the
security headers for Vercel. Its Content-Security-Policy allows Formspree,
Google Analytics, Clarity and Vercel Analytics; add any other service you use.

## Licence

Code: see `LICENSE`. Fonts in `public/fonts`: SIL Open Font License 1.1, see
`public/fonts/OFL.txt`.
