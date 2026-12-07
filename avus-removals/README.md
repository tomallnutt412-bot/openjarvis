# Avus Removals — website

Static single-page site (HTML / CSS / vanilla JS). There's no build step: open `index.html` or upload the folder to any static host (Netlify, Cloudflare Pages, GitHub Pages, cPanel).

```
index.html      All page content, SEO meta tags and LocalBusiness structured data
css/styles.css  Design system and the styles for each section (mobile-first)
js/main.js      Menu, scroll reveal, FAQ, form validation and submission
img/            Photos (see below)
favicon.svg, robots.txt, sitemap.xml
```

## Photos

The layout has three photo slots. Until a photo is added, each one shows a styled navy panel instead, so nothing looks broken.

| File              | Where it's used                    | Suggested shot                                        | Size          |
|-------------------|------------------------------------|-------------------------------------------------------|---------------|
| `img/hero.jpg`    | Hero background (subject on right) | Clean branded van outside a home, or the team at work | 2400×1400, under 350 KB |
| `img/why.jpg`     | "Why choose Avus" (portrait)       | Team carefully wrapping furniture                     | 1200×1500     |
| `img/storage.jpg` | Storage section                    | Bright, tidy storage facility                         | 1500×1200     |
| `img/og-image.jpg`| Social share preview               | Logo on navy, or the hero photo                       | 1200×630      |

Real photos of Avus's own vans and team will build the most trust. Export them as JPG at about 75% quality.

## Quote form

- **On Netlify:** works as-is. Enquiries appear under Forms; set up email notifications there.
- **Anywhere else:** create a free form endpoint (Formspree, Basin and similar services) and put its URL in the form's `data-endpoint=""` attribute in `index.html`.

If sending fails, the visitor sees both phone numbers so the enquiry isn't lost.

## Content to check before launch

- The rating shows as **9.4/10 from 48+ reviews** (in the hero, trust bar and reviews badge). Google shows ratings out of 5, so you might prefer "4.7 out of 5". Search for `9.4` to change it.
- No business email address is shown because none was supplied. Add one to the contact list and footer if you want it there.
