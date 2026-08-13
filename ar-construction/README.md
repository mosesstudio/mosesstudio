# AR Construction Birmingham Limited — website

Static site (no build step). Open `index.html` or serve the folder:

```bash
python3 -m http.server 3000 --directory ar-construction
```

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home — positioning, services index, process, work, reviews, CTA |
| `services.html` | What we build — five scopes, pricing rationale, FAQ |
| `about.html` | The firm, four operating principles, area covered |
| `contact.html` | Enquiry form, map, address, opening, contact FAQ |

`assets/css/site.css` — single stylesheet, design tokens at the top.
`assets/js/site.js` — ~9 KB, vanilla, no dependencies.

## Design system

- **Palette** — ink `#111214`, plaster `#F4F1EB`, clay `#C24E2C`, stone, amber.
  Clay has two text-safe variants: `--clay-ink` on light, `--clay-soft` on dark,
  so every accent text run clears WCAG AA 4.5:1. Don't use `--clay` for body text
  on a light background.
- **Type** — Archivo (display, tight tracking), IBM Plex Sans (body),
  IBM Plex Mono (labels, numerals), Instrument Serif italic (accent only).
- **Motion** — scroll reveals, hero parallax, cursor-follow service preview,
  counters. All disabled under `prefers-reduced-motion`.

## Before launch — required

The site deliberately shows `[CONTENT NEEDED: …]` markers instead of invented
facts. Everything currently stated is traceable to the Google Business Profile
(name, address, phone, plus code, 5.0 rating from 2 reviews, 9am opening).

Must be resolved:

1. **Contact form has no backend.** It validates in the browser only — nothing is
   delivered. Point it at a form handler or `mailto:`.
2. **Photography.** All images are AI-generated and labelled "Illustrative".
   Replace with real project photos and remove the `card__tag` labels and the
   illustrative-image disclaimers.
3. **Service list** — confirm what the company actually takes on.
4. **Reviews** — both Google reviewers left star ratings without written text.
5. **Company details** — registration number, VAT, insurance, guarantees, trade bodies.
6. **Opening hours** for each day; only "opens 9am" is published.
7. **Privacy policy and terms**; social profile URLs if any.
8. **Domain** — `arconstructionbirmingham.co.uk` is a placeholder in canonical
   tags, Open Graph URLs, `sitemap.xml` and `robots.txt`. Update all of them.

Run `grep -rn "CONTENT NEEDED" *.html` to list every outstanding item.

## Accessibility & SEO

Skip link, visible focus rings, labelled form fields with live error messaging,
one `<h1>` per page, semantic landmarks, alt text on all images, reduced-motion
support. Contrast audited to AA. Per-page titles/meta descriptions,
`GeneralContractor` / `ContactPage` / `BreadcrumbList` JSON-LD, sitemap, robots.
Images are WebP with JPEG fallback and explicit dimensions.
