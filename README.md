# Boxquent website

Website for Boxquent, a custom packaging manufacturer with a sales office in Miami that serves businesses in the United States and United Kingdom. Built with Next.js, React and TypeScript.

![Homepage with the five manufacturing stages](docs/screenshots/home.jpg)

## What is in it

- **45 product pages** in 9 categories, with specifications, buying advice and questions
- **7 free buyer tools** that run in the browser
- **Quote, sample and call request forms** that arrive by email
- **10 packaging guides**, 6 industry pages, and separate pages for US and UK buyers
- **Explainer videos** with captions and chapters
- **Search ready**: static HTML, structured data, sitemap, `robots.txt` and `llms.txt`

## Buyer tools

| Tool | What it does | Path |
| --- | --- | --- |
| Box designer | Logo, text, social icons and QR codes on any side of a 3D box, with multi-color designs, patterns, foil, finishes, a print check, an order sheet and sharing by link or WhatsApp | `/tools/box-designer/` |
| Dieline generator | Full-size flat templates as PDF, SVG or DXF, with bleed and safe area on separate layers | `/tools/dieline-generator/` |
| Artwork checker | Checks PDF, AI, SVG, PNG and JPG files for resolution, bleed, color mode and fonts. Files stay on the device | `/tools/artwork-checker/` |
| Carton and pallet calculator | Boxes per carton and pallet, weight, volume and a 3D pallet view | `/tools/pallet-calculator/` |
| Material selector | Board, flute and print method by box type | `/tools/material-selector/` |
| Box selector | Three questions to a box category | `/tools/box-selector/` |
| MOQ tier guide | What an order size means for the minimum | `/tools/moq-estimator/` |

Dielines from the generator are drafts for artwork and size tests. The factory confirms the final dieline before production.

| Box designer | Dieline generator |
| --- | --- |
| ![3D box designer](docs/screenshots/box-designer.jpg) | ![Dieline generator showing a mailer box](docs/screenshots/dieline-generator.jpg) |
| **Carton and pallet calculator** | **Artwork checker** |
| ![Pallet calculator](docs/screenshots/pallet-calculator.jpg) | ![Artwork checker](docs/screenshots/artwork-checker.jpg) |

![Product page for custom mailer boxes](docs/screenshots/product-page.jpg)

### On phones

![Homepage, box designer and pallet calculator on a phone](docs/screenshots/mobile.jpg)

## Folders

| Folder | Contents |
| --- | --- |
| `app/` | Pages, sitemap, robots, `llms.txt` and the form endpoint |
| `components/` | Interface parts and the tools |
| `lib/` | Content, business facts and the sums behind the tools |
| `public/` | Images, videos and captions |
| `scripts/` | Image sizes, style build, reports and IndexNow |
| `theme/` | Colors, fonts and shapes |

## How it works

Every page is static HTML; only `/api/quote/` runs on the server.

## Run it

    npm install
    npm run dev      # local work
    npm run build && npm start

Needs Node 20.9 or newer. Host it anywhere that runs a Node server (Vercel, Hostinger Node, a VPS). A static export will not work, because the form and redirects need the server.

## Before launch

1. Copy `.env.example` to `.env.production.local` (or set the same variables at the host) and add a Resend key. Until then, the form tells visitors it cannot send and offers WhatsApp and email with their answers filled in.
2. Send one real test from `/get-quote/` and `/book-a-call/`.
3. Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Where things are

| Change | File |
| --- | --- |
| Brand name, registered company name | `lib/brand.ts` |
| Phone, email, address, social profiles | `lib/site.ts` |
| Product text, titles, FAQs | `lib/products.ts` |
| Categories | `lib/categories.ts` |
| Guides | `lib/guides.ts` |
| Logo | `Logo` in `components/ui.tsx`, plus `app/icon.svg` and `app/apple-icon.png` |
| Colors, fonts, button shapes | `theme/ycb.ts`, then `npm run theme` (needs Node 22.13 or newer) |
| Product images | `public/images/products/<product-slug>.webp` (square, 1000 px or larger; smaller copies are made on build) |
| Search and AI crawler rules | `app/robots.ts`, `app/llms.txt/route.ts` |
| Old URL redirects | `next.config.ts` |

Adding an entry to `lib/products.ts` with a matching image creates the page, the sitemap entry, the schema and the internal links.

## Design system

The interface uses [Astryx](https://github.com/meta/astryx), Meta's open-source component library (MIT, still in beta, so pin the version and test before upgrading). It runs the interactive parts: forms and the box builder. Pages without them load none of its scripts; they use the same theme values from `theme/ycb.css` with plain HTML (link buttons, menus, tables, questions), which keeps phones fast. Page layout classes are in `app/globals.css`.

`app/astryx.generated.css` holds only the Astryx styles this site uses. The build stops with a message if it falls behind. After adding or removing an Astryx component:

    node scripts/astryx-css.mjs --full && npx next build && npm run css && npm run build

## Pictures

The eight pictures in `public/images/process/` are 3D illustrations of the manufacturing stages, and the pages say so. Do not remove that note unless real photographs replace them.

The product pictures are photo-realistic 3D renders of sample designs, not photographs of finished orders. The About page, the Terms and the alt text say so. When you have photographs of real orders, replace the files under the same names and update those three places.

## Positioning rules

Boxquent is presented as an in-house custom packaging manufacturer for US and UK businesses. Keep these rules when you edit copy: never publish a price; never publish one minimum order number, because the MOQ depends on the product; the main call to action is "Request a custom quote"; no reviews, certificates or turnaround times unless they are real.

Product, category and guide addresses stay as they were on the live site. `/uk/` and `/usa/` are single pages with facts for each market; do not copy product pages under them.

| What | Where |
|---|---|
| Names buyers use, versions we make, what to send for a quote | `lib/product-extra.ts` |
| Industry pages | `lib/industries.ts` |
| Factory stages | `components/process.tsx` |
| Real factory photos | `lib/factory.ts` (eight slots on `/manufacturing/`) |
| Technical specifications | `lib/specs.ts` |
| Certificates, material labels, sustainability table | `lib/compliance.ts` |
| Case studies | `lib/case-studies.ts` (a study stays noindex until every required fact is filled in) |
| Buyer tools and MOQ tier limits | `lib/tools.ts` |
| Dieline shapes and allowances | `lib/dieline.ts` |
| Artwork checks | `lib/artwork.ts` |
| Carton and pallet sums | `lib/packing.ts` |
| Videos: scripts, storyboards, upload dates | `lib/videos.ts` (then `npm run video-docs` rewrites `docs/VIDEO_BRIEF.md` and the draft captions) |
| Video files and posters | `public/videos/` and `public/images/`, named as in `docs/VIDEO_BRIEF.md`. A video shows once its MP4 and WebM are both there; rebuild after adding them |
| Box designer: multi-color designs | `lib/box-blocks.ts` |
| Box designer: the design in each product picture, opened by "Customize this design" | `lib/box-templates.ts` |
| Box designer: styles, fit allowances, carrier figures | `lib/box-design.ts` (check the carrier figures once a year) |
| Fonts, colors and corner sizes | `theme/ycb.ts`, then `npm run theme`; page styles are in `app/globals.css` |

## Content reports

Each build writes two working lists to `docs/`: open content questions (`npm run missing`) and the video brief (`npm run video-docs`). They are not kept in the repository. `npm run dev` shows markers where a fact is still open. A normal build shows plain wording instead, so a marker cannot go live by accident.

## Search engines and AI assistants

1. After launch, verify the site in Google Search Console and Bing Webmaster Tools. Put the codes in `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION`, then submit `/sitemap.xml` in both.
2. When pages change, update the date in `lib/site.ts` (`updated`), deploy, then run `npm run indexnow`. It lists the changed pages; add `-- --send` to notify Bing and other IndexNow engines.
3. Each quote email shows "Found us through" (for example google.com, bing.com or chatgpt.com) and the first page visited.

No file, tag or schema can guarantee a place in Google, Bing, ChatGPT, Gemini, Claude or Perplexity. `robots.txt` lets their crawlers in, and `llms.txt` is a courtesy that Google does not use.

### Factory photos to take

Raw board in storage, printing press running, a printed sheet being checked, foil or lamination, die cutting, folding and gluing, rigid box wrapping, a size check with a ruler, packed cartons ready to leave, and a group of finished sample boxes. Shoot in landscape, in daylight, with no other customer's private artwork visible.

## Phones and tablets

Breakpoints: up to 640 px phones, 641 to 800 px open foldables and small tablets, 801 to 1000 px tablets and phones on their side. Dropdowns and dates use the phone's own pickers. `app/manifest.ts` and `public/icon-*.png` cover "Add to Home Screen". Test on a real iPhone and a real Android phone before launch.
