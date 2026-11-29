# Rehan Ayaz website and CMS audit

The portfolio has seven main public routes, four service detail pages, ten project case studies, three articles and a routed 404. The website editor is organized by the places those elements appear. Its 46 content sections are seeded from the website that was present before the change.

## Page and component inventory

| Website surface | CMS controls and relationships |
| --- | --- |
| Global header and navigation | Two-part wordmark, seven existing drawer entries with label, destination and display number, menu copy, portrait, decorative images and accessibility labels. Menu entries can be added, removed and reordered. Existing navigation is flat. |
| Site identity and contact | Public name, role, email, phone, WhatsApp destination, social links and the statistics shared by Home, About and Pricing. The Services page retains its original service-specific figures. |
| Global footer and legal | Heading, description, two independently ordered navigation columns, copyright, artwork, Terms and Privacy labels and policy copy. The existing legal dialogs can open from the shared footer on inner pages. |
| Homepage metadata | Browser title, description, social image and image alt text. The server HTML provides the original default metadata before JavaScript. |
| Home hero and introduction | Heading, availability wording, portrait, introduction, captions, graphics, links and CTA labels. The public name and contact links use site identity. |
| Home technology logos and capabilities | Editable technology logo list, names and image sources. Both capability marquee tracks and the shared page ribbon are ordered lists. |
| Home service showcase | Four existing animated card placements, titles, descriptions, video source, audio sources and decorative artwork. The card positions and SVG artwork are part of the existing animation. |
| Home selected work and dialogs | Project list feeds selected work and project links. The existing service dialog has its copy and imagery. The food-delivery dialog draws project content and images from the project record. |
| Experience, certifications and process | Repeatable roles, dates, locations, descriptions, light and dark logos, certification details, linked certificate images and process steps. Public markup and activity triggers retain their existing design. |
| Homepage FAQs, gallery and pricing | Ordered questions and answers, gallery image, alt text, title and category, shared packages, pricing, features, CTA labels and prefilled WhatsApp messages. Original gallery motion and placements remain available. |
| About | Banner, biography, portraits, stats labels, work process, service preview cards, pricing, contact links, inquiry labels, project options, budget options and WhatsApp draft. |
| Services listing and all four detail pages | Listing and banner copy, service title and summary, card image, technologies, detail heading and narrative, ordered process and benefits, FAQs, image slots, inquiry CTA and related case studies. |
| Projects listing and all ten case studies | Record title and group, URL aliases, metadata, cards and captions, desktop and mobile images, case study narrative, supporting photos, highlights and next-case-study navigation. The listing and homepage use the same records. |
| Blog and article pages | Category filters, article titles, dates, author, reading time, cover, excerpts, tags, body sections, supporting images, quotation and takeaways. Article paragraphs support bold, italic and links. Recent and next links use the same article list. |
| Pricing | Shared plans and CTA, pricing page metadata, shared capability ribbon, pricing statistics and separate pricing FAQs. |
| Contact and inquiry forms | Contact page copy, imagery and map. The homepage submits the existing WhatsApp handoff. About prepares a WhatsApp draft for the visitor to open. The shared form on Contact and other inner pages now stores a submission before showing its existing success message. The protected inbox displays project, budget, email, message and review status. |
| 404 and preloader | Routed 404 copy, images and links, with the existing project and capability anchors available on Home. The preloader keeps its original mark and timing. The static Apache error documents remain available as deployment fallbacks. |

The older generic CMS categories describe template features such as campaigns, subscribers and team directories that the portfolio does not render. They are absent from the primary editing navigation. Their legacy URLs and underlying SQLite records remain available in local mode. Layout CSS, vendor assets, accessibility behavior and the fixed route templates stay in source.

## Persistence and access

The default local CMS uses SQLite and the existing protected administrator session. Publishing uses a section version so a save can detect another editor’s intervening change. Public reads expose website content. Inquiry reads require the appropriate admin permissions. Same-origin public tabs reload on publish, and any new page load retrieves the backend content.

Supabase project **Rehan** was inspected through its authenticated dashboard before the migration. The public schema had zero application tables, zero public or Storage policies, zero Auth users and zero buckets or objects. The existing platform routine was recorded in the pre-change application inventory. The Free plan had no scheduled backup. There were no application rows or Storage objects to export from the remote project. The local project backup and both SQLite snapshots were taken before implementation.

The migration ran in a single PostgreSQL transaction. It added a versioned content table, a private inquiries table and an image bucket. The 46 imported content records matched the local seed through the public Data API. Supabase Auth membership is checked through the server-controlled portfolio_admin claim. Anonymous users can read published content and submit an inquiry through the bounded RPC. Listing inquiry data and editing content require the admin claim. Uploaded website images are publicly readable from the new bucket. Upload and listing are admin-only. Existing bundled photos, video, fonts and scripts remain at their original paths.

The Supabase preview build uses the publishable key and project URL in an ignored local mode file. No service key is needed in the browser. The existing local account remains in SQLite. A confirmed Supabase Auth account with the CMS claim is still needed for live dashboard sign-in and an authenticated Storage upload test.

## Verification

- Production build succeeded. The local integration suite passed 11 tests, including API round-tripping for all 46 seeded sections, stale-version rejection, gallery add, remove and reorder, published image access, private inquiries, role checks and restart persistence.
- Baseline and CMS render markup matched on all 25 public route instances after excluding the added form wiring attribute and two repaired anchor IDs. The static media audit resolved all 197 rendered local media targets.
- Chrome opened all 46 authenticated editor forms with no console errors. An isolated Hero edit published to the public page, and restoring the original text updated an already-open public tab. A shared email edit appeared on About and Contact, and a mobile-width inquiry reached the protected inbox with its selected project and status. The isolated public values used for these checks were restored.
- Chrome checked Home, About, Projects and Contact at widths of 768 and 390 CSS pixels. These routes showed their headings with no document-width overflow. A desktop screenshot was compared with the original homepage.
- Live Supabase rollback tests verified anonymous content reads, denied anonymous edits and inquiry reads, rejected a CMS claim in user-editable metadata, and verified authorized content version increments and inquiry review. A REST request without an admin session received HTTP 401 for inquiry reads.
- The Supabase-backed Chrome preview rendered Contact, opened both footer legal dialogs, and showed the authorized-account sign-in gate at /admin.
- An authenticated Supabase sign-in and Storage upload require the first approved administrator account. No live-host deployment was performed.

## Local and Supabase entry points

Use the current local editor at **http://127.0.0.1:3106/admin**. To restart it later, run the Node backend with **npm run admin:server** and the Vite frontend with **npm run dev**. The production-style local server uses **npm run build** followed by **npm start**.

Run **npm run dev -- --mode supabase --host 127.0.0.1 --port 3108** to preview the Supabase-backed website. The current local Supabase preview is **http://127.0.0.1:3108**. Use **npm run build -- --mode supabase** for a Supabase-configured build.

The project archive is **backup-before-site-cms-20261128.tar**. Consistent SQLite snapshots and the pre-migration Supabase application inventory are in **server/data/pre-site-cms-20261128**. The source migration is **supabase/migrations/20261128000100_portfolio_cms.sql**. The repeatable website-content export is **node supabase/export-site-content.mjs**.

