# Technical SEO Audit - Rehan Ayaz

Audit-only baseline | December 3, 2026 | Existing local React + Vite project. No fixes, deployment, architecture migration, browser control or live requests were performed for this audit. Existing uncommitted SEO work is part of the baseline. The issue statuses below were updated after the user approved technical fixes; original evidence and issue counts remain the baseline. No synthetic overall health score is assigned.

## 1. Project Information

Project persnol-portfolio 1.0.0. Installed versions: {"react": "18.3.1", "react-dom": "18.3.1", "react-router-dom": "7.18.6", "vite": "5.4.21"}. React Router handles public pages, dynamic services/projects/blog routes, aliases and private admin/dashboard routes. Vite production build uses build/prerender.js with React static rendering; main.jsx uses client createRoot and fetches CMS data. This is build-time prerendering plus client rendering, not request-time SSR. No Helmet or dedicated SEO dependency is installed; PageMetadata.jsx handles metadata and JSON-LD.

25 canonical content pages inspected in generated initial HTML and tested by the local Node HTTP checker, plus 404 and private/redirect utility samples. Route families and aliases are separately listed below. Source inventory is in scratch/seo-complete-audit/evidence.json. Assets reside in public/assets (CSS, JS, GSAP, images, fonts), public/gallery, public/images, public/video and public/audio, with a parallel root assets directory. Local Google Fonts and jsDelivr references remain external dependencies.

Checkpoint: scratch/seo-complete-audit/pre-audit-checkpoint.zip records the working-tree delta and Git HEAD. Unchanged tracked source/assets are recoverable from that Git commit. No stash, commit, reset or index change was made.

## 2. Overall SEO Health

| Confirmed issue groups | Critical | High | Medium | Low |
| --- | --- | --- | --- | --- |
| 13 | 0 | 2 | 7 | 4 |

Fresh production build and initial-HTML checks passed. Existing prerendering solves the previously observed empty production template in the local artifact. This audit does not treat earlier live/Semrush results as evidence of the current local output or imply the local fixes are deployed.

Passed automated baseline: all 25 canonical pages have one H1, unique titles, descriptions, canonical/OG URLs on the active Vercel origin, index/follow directives and parseable JSON-LD; 223 referenced local assets and 29 internal destinations resolve in the existing crawler. HTTP checker validates 25 clean routes, generic 404, missing asset, admin noindex, sitemap content type and portfolio redirect. See detailed per-page issues below.

## 3. Detailed Audit Findings

### SEO-001 - Unknown detail routes return a successful app shell

| Field | Finding |
| --- | --- |
| Issue ID | SEO-001 |
| Category | Routing |
| Issue Title | Unknown detail routes return a successful app shell |
| Description | The server and Vercel configuration fall back to __app for any one-segment detail slug; React renders Error404 only after JavaScript. |
| Affected URL | /blog/:unknown, /projects/:unknown, /services/:unknown |
| Severity | High |
| Evidence | server/index.js detail fallback; vercel.json rewrites; detail components return Error404. |
| Recommended Fix | Distinguish published routes from missing slugs and return HTTP 404; preserve valid CMS route support. |
| File Location | server/index.js; vercel.json; src/pages/*DetailPage.jsx |
| Status | Verified locally |

Current result: Unknown detail slugs return 404/noindex in the Node server; Vercel broad detail rewrites removed. Existing project aliases retained. Vercel deployment behavior remains unverified; new CMS routes on static hosting require a rebuild.

### SEO-002 - Public CSS and JS bypass minification

| Field | Finding |
| --- | --- |
| Issue ID | SEO-002 |
| Category | Assets |
| Issue Title | Public CSS and JS bypass minification |
| Description | Vite copies public files without transforming these resources. |
| Affected URL | All public pages |
| Severity | Medium |
| Evidence | public/assets/css/slick.css and public/assets/js/button-motion.js retain source indentation/comments. |
| Recommended Fix | Minify production copies only, preserving behavior and CSS cascade. |
| File Location | vite.config.js; public/assets/css/slick.css; public/assets/js/button-motion.js |
| Status | Verified |

Current result: Production-only esbuild minification for slick.css and button-motion.js; source assets unchanged.

### SEO-003 - Source discovery files name the future domain

| Field | Finding |
| --- | --- |
| Issue ID | SEO-003 |
| Category | Discovery |
| Issue Title | Source discovery files name the future domain |
| Description | Production build rewrites the files, but dev/static source copies remain inconsistent. |
| Affected URL | /robots.txt; /sitemap.xml |
| Severity | Medium |
| Evidence | public/robots.txt, robots.txt, public/sitemap.xml and sitemap.xml contain rehanayaz.com; dist uses active Vercel host. |
| Recommended Fix | Keep one generated source of truth aligned to the active host; retain explicit future launch override. |
| File Location | robots.txt; sitemap.xml; public/robots.txt; public/sitemap.xml; build/prerender.js |
| Status | Not Applicable - user accepted |

Current result: Future-domain source references retained by explicit instruction. Production default stays on the active Vercel origin.

### SEO-004 - No llms.txt in production output

| Field | Finding |
| --- | --- |
| Issue ID | SEO-004 |
| Category | Discovery |
| Issue Title | No llms.txt in production output |
| Description | Optional AI discovery document is absent. |
| Affected URL | /llms.txt |
| Severity | Low |
| Evidence | False |
| Recommended Fix | Optionally generate a concise file referencing existing canonical public pages. |
| File Location | public/; build/prerender.js |
| Status | Verified |

Current result: Build generates llms.txt with all 25 existing canonical content routes.

### SEO-005 - Blog listing invents a shared publication date

| Field | Finding |
| --- | --- |
| Issue ID | SEO-005 |
| Category | Structured data |
| Issue Title | Blog listing invents a shared publication date |
| Description | Every BlogPosting entry uses a fixed date, unlike detail pages using actual record dates. |
| Affected URL | /blog |
| Severity | Medium |
| Evidence | src/pages/BlogPage.jsx: datePublished: '2026-11-01' |
| Recommended Fix | Use actual supported publication dates or omit unavailable dates. |
| File Location | src/pages/BlogPage.jsx |
| Status | Not Applicable - user accepted |

Current result: Dummy blog content and shared dates intentionally left unchanged. Blog route/HTTP technical behavior remains included in SEO-001.

### SEO-006 - Custom select lacks complete keyboard interaction

| Field | Finding |
| --- | --- |
| Issue ID | SEO-006 |
| Category | Accessibility |
| Issue Title | Custom select lacks complete keyboard interaction |
| Description | Option li elements have click handlers; the trigger has no arrow-key selection handler and visible labels target hidden inputs. |
| Affected URL | / (contact form) |
| Severity | High |
| Evidence | Contact.jsx CustomSelect: role=option with onClick, no tabIndex or onKeyDown; label htmlFor targets hidden input. |
| Recommended Fix | Add keyboard selection, focus management and accessible trigger labelling without visual changes. |
| File Location | src/components/Contact.jsx |
| Status | Partially Fixed |

Current result: Added keyboard selection, Escape/Tab dismissal, trigger IDs for labels, listbox relationships and name/email accessible names. Build/static markup pass; interactive keyboard and assistive-technology verification pending.

### SEO-007 - CMS failure silently prerenders defaults

| Field | Finding |
| --- | --- |
| Issue ID | SEO-007 |
| Category | Rendering |
| Issue Title | CMS failure silently prerenders defaults |
| Description | A CMS fetch failure can publish stale defaults and a different sitemap instead of current published content. |
| Affected URL | All CMS-driven public routes |
| Severity | Medium |
| Evidence | src/prerender.jsx loadPublicContent catches fetch failures and returns mergeSiteContent(). |
| Recommended Fix | Define a deliberate build failure or validated last-known published snapshot policy. |
| File Location | src/prerender.jsx; src/data/site-api.js |
| Status | Fixed - code reviewed |

Current result: Configured CMS fetch failures now abort prerendering rather than silently publish defaults. Successful default build verified; a simulated failing CMS integration was not executed.

### SEO-008 - Client entry waits for content fetch before rendering React

| Field | Finding |
| --- | --- |
| Issue ID | SEO-008 |
| Category | Rendering |
| Issue Title | Client entry waits for content fetch before rendering React |
| Description | Initial HTML exists, but interactions and preloader dismissal depend on fetch and animation initialization. |
| Affected URL | All public pages; especially / |
| Severity | Medium |
| Evidence | src/main.jsx fetchWebsite timeout 2000ms before render; createRoot replaces prerendered markup. |
| Recommended Fix | Measure startup; initialize from the matching prerender snapshot and reconcile CMS data without duplicating or delaying content. Architecture changes require approval. |
| File Location | src/main.jsx; src/App.jsx |
| Status | Fixed - code reviewed |

Current result: Default content renders immediately without the network gate; configured CMS builds embed an escaped public snapshot for immediate rendering. Fetch refresh remains enabled. Browser startup/performance comparison pending.

### SEO-009 - Standalone pricing schema lacks a specific priced offer

| Field | Finding |
| --- | --- |
| Issue ID | SEO-009 |
| Category | Structured data |
| Issue Title | Standalone pricing schema lacks a specific priced offer |
| Description | PriceSpecification has currency and description but no actual price or parent Offer. |
| Affected URL | /pricing |
| Severity | Low |
| Evidence | src/pages/PricingPage.jsx pricingSchema |
| Recommended Fix | Model actual visible offers and prices if suitable, or omit unsupported pricing markup; do not invent values. |
| File Location | src/pages/PricingPage.jsx |
| Status | Verified |

Current result: Removed unsupported standalone PriceSpecification semantics; pricing now uses a truthful WebPage schema and keeps visible prices unchanged.

### SEO-010 - Images lack intrinsic width and height

| Field | Finding |
| --- | --- |
| Issue ID | SEO-010 |
| Category | HTML / images / linking |
| Issue Title | Images lack intrinsic width and height |
| Description | Generated initial HTML contains the recorded instances. |
| Affected URL | /, /about, /services, /projects, /blog, /pricing, /contact, /services/web-development, /services/ai-automation, /services/saas-development, /services/mobile-apps, /projects/food-delivery-app-4u, /projects/erp-system-4u, /projects/ar-gadgets, /projects/it-pro-services, /projects/hassan-tech, /projects/anwan-llc, /projects/sa-market, /projects/legacy-building-group, /projects/codenest-online, /projects/shabelle-capital, /blog/scalable-web-architectures-nextjs-react, /blog/modern-headless-cms-wordpress-supabase, /blog/full-stack-performance-optimization-core-web-vitals, /blog/building-production-ready-ai-agents-llms |
| Severity | Medium |
| Evidence | {"/": 282, "/about": 65, "/services": 55, "/projects": 42, "/blog": 25, "/pricing": 45, "/contact": 24, "/services/web-development": 44, "/services/ai-automation": 42, "/services/saas-development": 44, "/services/mobile-apps": 42, "/projects/food-delivery-app-4u": 27, "/projects/erp-system-4u": 27, "/projects/ar-gadgets": 27, "/projects/it-pro-services": 27, "/projects/hassan-tech": 27, "/projects/anwan-llc": 27, "/projects/sa-market": 27, "/projects/legacy-building-group": 27, "/projects/codenest-online": 27, "/projects/shabelle-capital": 27, "/blog/scalable-web-architectures-nextjs-react": 36, "/blog/modern-headless-cms-wordpress-supabase": 36, "/blog/full-stack-performance-optimization-core-web-vitals": 36, "/blog/building-production-ready-ai-agents-llms": 36} |
| Recommended Fix | Add actual intrinsic dimensions with existing CSS sizing preserved; verify layout. |
| File Location | Generated dist HTML; relevant src/components and src/pages; full evidence JSON maps pages |
| Status | Open - visual verification required |

Current result: No blanket dimension attributes added: CSS and dynamic image sizing need per-image browser comparison to preserve the design. No CLS improvement is claimed.

### SEO-011 - Heading levels skip hierarchy

| Field | Finding |
| --- | --- |
| Issue ID | SEO-011 |
| Category | HTML / images / linking |
| Issue Title | Heading levels skip hierarchy |
| Description | Generated initial HTML contains the recorded instances. |
| Affected URL | /, /about |
| Severity | Low |
| Evidence | {"/": [[["h3", "Pricing, Payments & Refunds (Pakistan & International)"], ["h5", "Refund Policy"]]], "/about": [[["h3", "Pricing, Payments & Refunds (Pakistan & International)"], ["h5", "Refund Policy"]]]} |
| Recommended Fix | Review semantics and preserve typography via existing classes. |
| File Location | Generated dist HTML; relevant src/components and src/pages; full evidence JSON maps pages |
| Status | Verified in HTML |

Current result: Refund subheading changed from h5 to h4; existing explicit refund typography selector now uses the class on h4. Text unchanged. Pixel comparison remains unverified.

### SEO-012 - Large rendered image resources

| Field | Finding |
| --- | --- |
| Issue ID | SEO-012 |
| Category | Performance |
| Issue Title | Large rendered image resources |
| Description | Some referenced images exceed the audit review threshold of 300 KB; this is a review threshold, not a measured CWV failure. |
| Affected URL | See affected image inventory |
| Severity | Medium |
| Evidence | {"/assets/images/header/mens.png": 1770689, "assets/images/award/cert_20260809_125035_efd63cd14e40.jpg": 537489, "/gallery/gallery-06.jpg": 639243, "/assets/images/project-details/food-delivery-app-4u/phone-flat-lay.webp": 350722, "/assets/images/project-details/hassan-tech/tablet-catalog.webp": 368158, "/assets/images/project-details/sa-market/phone-category-view.webp": 421300, "/assets/images/project-details/legacy-building-group/tablet-construction.webp": 348290, "/assets/images/project-details/shabelle-capital/investment-tablet.webp": 345782} |
| Recommended Fix | Inspect actual displayed sizes and delivery; optimize encodings without replacing artwork. |
| File Location | public/assets/images; public/gallery; public/images |
| Status | Open - performance review required |

Current result: The 300KB flag is a review threshold, not a measured CWV failure. Artwork/encoding has not been replaced or recompressed without visual measurement.

### SEO-013 - Metadata length needs editorial review

| Field | Finding |
| --- | --- |
| Issue ID | SEO-013 |
| Category | Metadata |
| Issue Title | Metadata length needs editorial review |
| Description | Character counts fall outside review bands; actual search snippets depend on pixel width and query, not a strict character limit. |
| Affected URL | /services, /projects, /blog, /pricing, /services/web-development, /services/ai-automation, /services/saas-development, /services/mobile-apps, /projects/it-pro-services, /blog/scalable-web-architectures-nextjs-react, /blog/modern-headless-cms-wordpress-supabase, /blog/full-stack-performance-optimization-core-web-vitals, /blog/building-production-ready-ai-agents-llms |
| Severity | Low |
| Evidence | {"/services": {"title": 71, "description": 167}, "/projects": {"title": 68, "description": 130}, "/blog": {"title": 70, "description": 129}, "/pricing": {"title": 67, "description": 173}, "/services/web-development": {"title": 68, "description": 337}, "/services/ai-automation": {"title": 67, "description": 319}, "/services/saas-development": {"title": 68, "description": 287}, "/services/mobile-apps": {"title": 71, "description": 320}, "/projects/it-pro-services": {"title": 86, "description": 129}, "/blog/scalable-web-architectures-nextjs-react": {"title": 86, "description": 147}, "/blog/modern-headless-cms-wordpress-supabase": {"title": 74, "description": 147}, "/blog/full-stack-performance-optimization-core-web-vitals": {"title": 76, "description": 143}, "/blog/building-production-ready-ai-agents-llms": {"title": 72, "description": 137}} |
| Recommended Fix | Review accurate page-specific snippets; do not truncate blindly. |
| File Location | src/pages; shared/site-copy.js; shared/site-content.js |
| Status | Partially Fixed |

Current result: Service detail titles shortened and descriptions use the existing service short descriptions. Other length flags remain editorial review items; dummy blog metadata left unchanged. No automatic arbitrary truncation.

## 4. Page-by-Page Audit

### /

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/ |
| Page title | Rehan Ayaz - Professional Web Developer & WordPress Specialist (62 characters) |
| Meta description | Rehan Ayaz is a professional web developer and WordPress specialist creating responsive, SEO-friendly websites for businesses, bloggers, and eCommerce brands. (158 characters) |
| H1 | Web Developer |
| Canonical URL | https://personal-teal-eta.vercel.app/ |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Rehan Ayaz - Professional Web Developer & WordPress Specialist, og:description: Rehan Ayaz is a professional web developer and WordPress specialist creating responsive, SEO-friendly websites for businesses, bloggers, and eCommerce brands., og:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.png, og:url: https://personal-teal-eta.vercel.app/, twitter:card: summary_large_image, twitter:title: Rehan Ayaz - Professional Web Developer & WordPress Specialist, twitter:description: Rehan Ayaz is a professional web developer and WordPress specialist creating responsive, SEO-friendly websites for businesses, bloggers, and eCommerce brands., twitter:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.png |
| Image issues | 287 images; 0 missing alt; 122 empty alt (decoration must be reviewed); 282 missing intrinsic dimension pairs; 3 >300KB; 0 srcset |
| Internal links | 35 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: @graph, FAQPage; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[(('h3', 'Pricing, Payments & Refunds (Pakistan & International)'), ('h5', 'Refund Policy'))] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-011 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /about

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/about |
| Page title | About Me – Web Developer & WordPress Specialist \| Rehan Ayaz (60 characters) |
| Meta description | Meet Rehan Ayaz, a web developer and WordPress specialist building fast, responsive websites and digital products for businesses worldwide. (139 characters) |
| H1 | About Me |
| Canonical URL | https://personal-teal-eta.vercel.app/about |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: About Me – Web Developer & WordPress Specialist \| Rehan Ayaz, og:description: Meet Rehan Ayaz, a web developer and WordPress specialist building fast, responsive websites and digital products for businesses worldwide., og:image: https://personal-teal-eta.vercel.app/assets/images/about/rehan/banner.webp, og:url: https://personal-teal-eta.vercel.app/about, twitter:card: summary_large_image, twitter:title: About Me – Web Developer & WordPress Specialist \| Rehan Ayaz, twitter:description: Meet Rehan Ayaz, a web developer and WordPress specialist building fast, responsive websites and digital products for businesses worldwide., twitter:image: https://personal-teal-eta.vercel.app/assets/images/about/rehan/banner.webp |
| Image issues | 107 images; 0 missing alt; 53 empty alt (decoration must be reviewed); 65 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 25 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, Person; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[(('h3', 'Pricing, Payments & Refunds (Pakistan & International)'), ('h5', 'Refund Policy'))] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-011 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /services

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/services |
| Page title | Services - Web Development, WordPress, SaaS & AI Solutions \| Rehan Ayaz (71 characters) |
| Meta description | Explore professional digital engineering services by Rehan Ayaz: custom WordPress development, high-performance React web apps, SaaS platforms, and speed optimization. (167 characters) |
| H1 | Services |
| Canonical URL | https://personal-teal-eta.vercel.app/services |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Services - Web Development, WordPress, SaaS & AI Solutions \| Rehan Ayaz, og:description: Explore professional digital engineering services by Rehan Ayaz: custom WordPress development, high-performance React web apps, SaaS platforms, and speed optimization., og:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp, og:url: https://personal-teal-eta.vercel.app/services, twitter:card: summary_large_image, twitter:title: Services - Web Development, WordPress, SaaS & AI Solutions \| Rehan Ayaz, twitter:description: Explore professional digital engineering services by Rehan Ayaz: custom WordPress development, high-performance React web apps, SaaS platforms, and speed optimization., twitter:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp |
| Image issues | 89 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 55 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 24 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, ItemList; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects |
| Page title | Projects & Portfolio - Case Studies & Live Deliverables \| Rehan Ayaz (68 characters) |
| Meta description | Explore Rehan Ayaz’s portfolio of Figma-to-WordPress builds, e-commerce stores, corporate websites, and online learning platforms. (130 characters) |
| H1 | Projects |
| Canonical URL | https://personal-teal-eta.vercel.app/projects |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Projects & Portfolio - Case Studies & Live Deliverables \| Rehan Ayaz, og:description: Explore Rehan Ayaz’s portfolio of Figma-to-WordPress builds, e-commerce stores, corporate websites, and online learning platforms., og:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp, og:url: https://personal-teal-eta.vercel.app/projects, twitter:card: summary_large_image, twitter:title: Projects & Portfolio - Case Studies & Live Deliverables \| Rehan Ayaz, twitter:description: Explore Rehan Ayaz’s portfolio of Figma-to-WordPress builds, e-commerce stores, corporate websites, and online learning platforms., twitter:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp |
| Image issues | 44 images; 0 missing alt; 11 empty alt (decoration must be reviewed); 42 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 37 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, ItemList; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /blog

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/blog |
| Page title | Blogs & Technical Insights - Web Architecture & WordPress \| Rehan Ayaz (70 characters) |
| Meta description | Read technical engineering guides, headless WordPress tutorials, and performance optimization case studies written by Rehan Ayaz. (129 characters) |
| H1 | Blogs Grid |
| Canonical URL | https://personal-teal-eta.vercel.app/blog |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Blogs & Technical Insights - Web Architecture & WordPress \| Rehan Ayaz, og:description: Read technical engineering guides, headless WordPress tutorials, and performance optimization case studies written by Rehan Ayaz., og:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp, og:url: https://personal-teal-eta.vercel.app/blog, twitter:card: summary_large_image, twitter:title: Blogs & Technical Insights - Web Architecture & WordPress \| Rehan Ayaz, twitter:description: Read technical engineering guides, headless WordPress tutorials, and performance optimization case studies written by Rehan Ayaz., twitter:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp |
| Image issues | 27 images; 0 missing alt; 11 empty alt (decoration must be reviewed); 25 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, Blog; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-005, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /pricing

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/pricing |
| Page title | Pricing Plans & Packages - Web Development & WordPress \| Rehan Ayaz (67 characters) |
| Meta description | Transparent, value-driven web development pricing packages by Rehan Ayaz. Basic, Standard, and Premium tiers tailored for startups, expanding stores, and enterprise portals. (173 characters) |
| H1 | Pricing Plan |
| Canonical URL | https://personal-teal-eta.vercel.app/pricing |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Pricing Plans & Packages - Web Development & WordPress \| Rehan Ayaz, og:description: Transparent, value-driven web development pricing packages by Rehan Ayaz. Basic, Standard, and Premium tiers tailored for startups, expanding stores, and enterprise portals., og:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp, og:url: https://personal-teal-eta.vercel.app/pricing, twitter:card: summary_large_image, twitter:title: Pricing Plans & Packages - Web Development & WordPress \| Rehan Ayaz, twitter:description: Transparent, value-driven web development pricing packages by Rehan Ayaz. Basic, Standard, and Premium tiers tailored for startups, expanding stores, and enterprise portals., twitter:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp |
| Image issues | 79 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 45 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 17 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, PriceSpecification; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-009, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /contact

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/contact |
| Page title | Contact Rehan Ayaz - Start a Project or Consultation \| Rehan Ayaz (65 characters) |
| Meta description | Get in touch with Rehan Ayaz for bespoke web development, custom WordPress themes, SaaS portals, or technical speed audits. Rapid 24-hour response. (147 characters) |
| H1 | Contact |
| Canonical URL | https://personal-teal-eta.vercel.app/contact |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Contact Rehan Ayaz - Start a Project or Consultation \| Rehan Ayaz, og:description: Get in touch with Rehan Ayaz for bespoke web development, custom WordPress themes, SaaS portals, or technical speed audits. Rapid 24-hour response., og:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp, og:url: https://personal-teal-eta.vercel.app/contact, twitter:card: summary_large_image, twitter:title: Contact Rehan Ayaz - Start a Project or Consultation \| Rehan Ayaz, twitter:description: Get in touch with Rehan Ayaz for bespoke web development, custom WordPress themes, SaaS portals, or technical speed audits. Rapid 24-hour response., twitter:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp |
| Image issues | 26 images; 0 missing alt; 11 empty alt (decoration must be reviewed); 24 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 17 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, ContactPage; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /services/web-development

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/services/web-development |
| Page title | Website Design & Development - Professional Engineering \| Rehan Ayaz (68 characters) |
| Meta description | Your website should explain what you offer and help visitors take the next step. I design and develop business websites, WordPress sites, and online stores around your content, brand, and customer journey. The work covers page layouts, responsive development, content management, and the forms or shopping features your project requires. (337 characters) |
| H1 | Web Development |
| Canonical URL | https://personal-teal-eta.vercel.app/services/web-development |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Website Design & Development - Professional Engineering \| Rehan Ayaz, og:description: Your website should explain what you offer and help visitors take the next step. I design and develop business websites, WordPress sites, and online stores around your content, brand, and customer journey. The work covers page layouts, responsive development, content management, and the forms or shopping features your project requires., og:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp, og:url: https://personal-teal-eta.vercel.app/services/web-development, twitter:card: summary_large_image, twitter:title: Website Design & Development - Professional Engineering \| Rehan Ayaz, twitter:description: Your website should explain what you offer and help visitors take the next step. I design and develop business websites, WordPress sites, and online stores around your content, brand, and customer journey. The work covers page layouts, responsive development, content management, and the forms or shopping features your project requires., twitter:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp |
| Image issues | 79 images; 0 missing alt; 11 empty alt (decoration must be reviewed); 44 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 27 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, Service; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /services/ai-automation

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/services/ai-automation |
| Page title | AI & Intelligent Automation - Professional Engineering \| Rehan Ayaz (67 characters) |
| Meta description | Repetitive work often moves through several tools before it reaches the right person. I build automation workflows that connect those steps, organize incoming information, and reduce manual handoffs. Suitable projects include lead routing, document processing, internal assistants, and updates between business systems. (319 characters) |
| H1 | AI Automation |
| Canonical URL | https://personal-teal-eta.vercel.app/services/ai-automation |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: AI & Intelligent Automation - Professional Engineering \| Rehan Ayaz, og:description: Repetitive work often moves through several tools before it reaches the right person. I build automation workflows that connect those steps, organize incoming information, and reduce manual handoffs. Suitable projects include lead routing, document processing, internal assistants, and updates between business systems., og:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp, og:url: https://personal-teal-eta.vercel.app/services/ai-automation, twitter:card: summary_large_image, twitter:title: AI & Intelligent Automation - Professional Engineering \| Rehan Ayaz, twitter:description: Repetitive work often moves through several tools before it reaches the right person. I build automation workflows that connect those steps, organize incoming information, and reduce manual handoffs. Suitable projects include lead routing, document processing, internal assistants, and updates between business systems., twitter:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp |
| Image issues | 77 images; 0 missing alt; 11 empty alt (decoration must be reviewed); 42 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 26 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, Service; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /services/saas-development

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/services/saas-development |
| Page title | SaaS Application Development - Professional Engineering \| Rehan Ayaz (68 characters) |
| Meta description | A SaaS product needs a coherent experience from the first sign-in to everyday work. I develop web applications with dashboards, account management, and the business workflows your users rely on. The scope can cover a focused initial release or a defined extension to an existing product. (287 characters) |
| H1 | SaaS Development |
| Canonical URL | https://personal-teal-eta.vercel.app/services/saas-development |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: SaaS Application Development - Professional Engineering \| Rehan Ayaz, og:description: A SaaS product needs a coherent experience from the first sign-in to everyday work. I develop web applications with dashboards, account management, and the business workflows your users rely on. The scope can cover a focused initial release or a defined extension to an existing product., og:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp, og:url: https://personal-teal-eta.vercel.app/services/saas-development, twitter:card: summary_large_image, twitter:title: SaaS Application Development - Professional Engineering \| Rehan Ayaz, twitter:description: A SaaS product needs a coherent experience from the first sign-in to everyday work. I develop web applications with dashboards, account management, and the business workflows your users rely on. The scope can cover a focused initial release or a defined extension to an existing product., twitter:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp |
| Image issues | 79 images; 0 missing alt; 11 empty alt (decoration must be reviewed); 44 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 27 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, Service; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /services/mobile-apps

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/services/mobile-apps |
| Page title | Mobile App Design & Development - Professional Engineering \| Rehan Ayaz (71 characters) |
| Meta description | Mobile experiences need clear priorities and comfortable interactions on a small screen. I design and develop application interfaces around the tasks people need to complete, including onboarding, browsing, bookings, and account activity. The agreed scope determines the platform, integrations, and release requirements. (320 characters) |
| H1 | Mobile App Development |
| Canonical URL | https://personal-teal-eta.vercel.app/services/mobile-apps |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Mobile App Design & Development - Professional Engineering \| Rehan Ayaz, og:description: Mobile experiences need clear priorities and comfortable interactions on a small screen. I design and develop application interfaces around the tasks people need to complete, including onboarding, browsing, bookings, and account activity. The agreed scope determines the platform, integrations, and release requirements., og:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp, og:url: https://personal-teal-eta.vercel.app/services/mobile-apps, twitter:card: summary_large_image, twitter:title: Mobile App Design & Development - Professional Engineering \| Rehan Ayaz, twitter:description: Mobile experiences need clear priorities and comfortable interactions on a small screen. I design and develop application interfaces around the tasks people need to complete, including onboarding, browsing, bookings, and account activity. The agreed scope determines the platform, integrations, and release requirements., twitter:image: https://personal-teal-eta.vercel.app/assets/images/header/mens.webp |
| Image issues | 77 images; 0 missing alt; 11 empty alt (decoration must be reviewed); 42 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 26 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, Service; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects/food-delivery-app-4u

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects/food-delivery-app-4u |
| Page title | Food Delivery App 4U - Case Study & Deliverables \| Rehan Ayaz (61 characters) |
| Meta description | A mobile-first, seven-page WordPress website for a food ordering and delivery platform, built from the client’s Figma design. (125 characters) |
| H1 | Food Delivery App 4U |
| Canonical URL | https://personal-teal-eta.vercel.app/projects/food-delivery-app-4u |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Food Delivery App 4U - Case Study & Deliverables \| Rehan Ayaz, og:description: A mobile-first, seven-page WordPress website for a food ordering and delivery platform, built from the client’s Figma design., og:image: https://personal-teal-eta.vercel.app/assets/images/projects/food-delivery/Food%20Delivery%20App%204U.webp, og:url: https://personal-teal-eta.vercel.app/projects/food-delivery-app-4u, twitter:card: summary_large_image, twitter:title: Food Delivery App 4U - Case Study & Deliverables \| Rehan Ayaz, twitter:description: A mobile-first, seven-page WordPress website for a food ordering and delivery platform, built from the client’s Figma design., twitter:image: https://personal-teal-eta.vercel.app/assets/images/projects/food-delivery/Food%20Delivery%20App%204U.webp |
| Image issues | 65 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 27 missing intrinsic dimension pairs; 2 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, CreativeWork; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects/erp-system-4u

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects/erp-system-4u |
| Page title | ERP System 4U - Case Study & Deliverables \| Rehan Ayaz (54 characters) |
| Meta description | An 11-page WordPress website that explains an ERP company’s software and guides B2B prospects toward an inquiry. (112 characters) |
| H1 | ERP System 4U |
| Canonical URL | https://personal-teal-eta.vercel.app/projects/erp-system-4u |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: ERP System 4U - Case Study & Deliverables \| Rehan Ayaz, og:description: An 11-page WordPress website that explains an ERP company’s software and guides B2B prospects toward an inquiry., og:image: https://personal-teal-eta.vercel.app/assets/images/projects/erp-system/ERP%20System%204U.webp, og:url: https://personal-teal-eta.vercel.app/projects/erp-system-4u, twitter:card: summary_large_image, twitter:title: ERP System 4U - Case Study & Deliverables \| Rehan Ayaz, twitter:description: An 11-page WordPress website that explains an ERP company’s software and guides B2B prospects toward an inquiry., twitter:image: https://personal-teal-eta.vercel.app/assets/images/projects/erp-system/ERP%20System%204U.webp |
| Image issues | 65 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 27 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, CreativeWork; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects/ar-gadgets

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects/ar-gadgets |
| Page title | AR Gadgets - Case Study & Deliverables \| Rehan Ayaz (51 characters) |
| Meta description | A WooCommerce store for tech accessories and gadgets with secure checkout, customer accounts, and order tracking. (113 characters) |
| H1 | AR Gadgets |
| Canonical URL | https://personal-teal-eta.vercel.app/projects/ar-gadgets |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: AR Gadgets - Case Study & Deliverables \| Rehan Ayaz, og:description: A WooCommerce store for tech accessories and gadgets with secure checkout, customer accounts, and order tracking., og:image: https://personal-teal-eta.vercel.app/assets/images/projects/ar-gadgets/AR%20Gadgets.webp, og:url: https://personal-teal-eta.vercel.app/projects/ar-gadgets, twitter:card: summary_large_image, twitter:title: AR Gadgets - Case Study & Deliverables \| Rehan Ayaz, twitter:description: A WooCommerce store for tech accessories and gadgets with secure checkout, customer accounts, and order tracking., twitter:image: https://personal-teal-eta.vercel.app/assets/images/projects/ar-gadgets/AR%20Gadgets.webp |
| Image issues | 65 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 27 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, CreativeWork; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects/it-pro-services

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects/it-pro-services |
| Page title | IT Pro – Custom Software Development Services - Case Study & Deliverables \| Rehan Ayaz (86 characters) |
| Meta description | A fast, service-focused corporate website built with Hello Elementor and Elementor Pro for a custom software development company. (129 characters) |
| H1 | IT Pro |
| Canonical URL | https://personal-teal-eta.vercel.app/projects/it-pro-services |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: IT Pro – Custom Software Development Services - Case Study & Deliverables \| Rehan Ayaz, og:description: A fast, service-focused corporate website built with Hello Elementor and Elementor Pro for a custom software development company., og:image: https://personal-teal-eta.vercel.app/assets/images/projects/it-pro/IT%20Pro%20Services.webp, og:url: https://personal-teal-eta.vercel.app/projects/it-pro-services, twitter:card: summary_large_image, twitter:title: IT Pro – Custom Software Development Services - Case Study & Deliverables \| Rehan Ayaz, twitter:description: A fast, service-focused corporate website built with Hello Elementor and Elementor Pro for a custom software development company., twitter:image: https://personal-teal-eta.vercel.app/assets/images/projects/it-pro/IT%20Pro%20Services.webp |
| Image issues | 65 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 27 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, CreativeWork; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects/hassan-tech

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects/hassan-tech |
| Page title | Hassan Tech - Case Study & Deliverables \| Rehan Ayaz (52 characters) |
| Meta description | An electronics and tech store with fast product browsing, secure checkout, and live chat for customers who have questions before buying. (136 characters) |
| H1 | Hassan Tech |
| Canonical URL | https://personal-teal-eta.vercel.app/projects/hassan-tech |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Hassan Tech - Case Study & Deliverables \| Rehan Ayaz, og:description: An electronics and tech store with fast product browsing, secure checkout, and live chat for customers who have questions before buying., og:image: https://personal-teal-eta.vercel.app/assets/images/projects/hassan-tech/Hassan%20Tech.webp, og:url: https://personal-teal-eta.vercel.app/projects/hassan-tech, twitter:card: summary_large_image, twitter:title: Hassan Tech - Case Study & Deliverables \| Rehan Ayaz, twitter:description: An electronics and tech store with fast product browsing, secure checkout, and live chat for customers who have questions before buying., twitter:image: https://personal-teal-eta.vercel.app/assets/images/projects/hassan-tech/Hassan%20Tech.webp |
| Image issues | 65 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 27 missing intrinsic dimension pairs; 2 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, CreativeWork; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects/anwan-llc

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects/anwan-llc |
| Page title | Anwan LLC - Case Study & Deliverables \| Rehan Ayaz (50 characters) |
| Meta description | A fast, modern online store designed to make a large retail catalog easy to search and filter. (94 characters) |
| H1 | Anwan LLC |
| Canonical URL | https://personal-teal-eta.vercel.app/projects/anwan-llc |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Anwan LLC - Case Study & Deliverables \| Rehan Ayaz, og:description: A fast, modern online store designed to make a large retail catalog easy to search and filter., og:image: https://personal-teal-eta.vercel.app/assets/images/projects/anwan-llc/anwan-llc.webp, og:url: https://personal-teal-eta.vercel.app/projects/anwan-llc, twitter:card: summary_large_image, twitter:title: Anwan LLC - Case Study & Deliverables \| Rehan Ayaz, twitter:description: A fast, modern online store designed to make a large retail catalog easy to search and filter., twitter:image: https://personal-teal-eta.vercel.app/assets/images/projects/anwan-llc/anwan-llc.webp |
| Image issues | 65 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 27 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, CreativeWork; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects/sa-market

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects/sa-market |
| Page title | SA Market - Case Study & Deliverables \| Rehan Ayaz (50 characters) |
| Meta description | An e-commerce marketplace with a wishlist and side-by-side product comparison to help shoppers make informed purchase decisions. (128 characters) |
| H1 | SA Market |
| Canonical URL | https://personal-teal-eta.vercel.app/projects/sa-market |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: SA Market - Case Study & Deliverables \| Rehan Ayaz, og:description: An e-commerce marketplace with a wishlist and side-by-side product comparison to help shoppers make informed purchase decisions., og:image: https://personal-teal-eta.vercel.app/assets/images/projects/sa-market/sa-market.webp, og:url: https://personal-teal-eta.vercel.app/projects/sa-market, twitter:card: summary_large_image, twitter:title: SA Market - Case Study & Deliverables \| Rehan Ayaz, twitter:description: An e-commerce marketplace with a wishlist and side-by-side product comparison to help shoppers make informed purchase decisions., twitter:image: https://personal-teal-eta.vercel.app/assets/images/projects/sa-market/sa-market.webp |
| Image issues | 65 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 27 missing intrinsic dimension pairs; 2 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, CreativeWork; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects/legacy-building-group

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects/legacy-building-group |
| Page title | Legacy Building Group - Case Study & Deliverables \| Rehan Ayaz (62 characters) |
| Meta description | A visual portfolio website that showcases a construction and real estate group’s projects and services. (103 characters) |
| H1 | Legacy Building |
| Canonical URL | https://personal-teal-eta.vercel.app/projects/legacy-building-group |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Legacy Building Group - Case Study & Deliverables \| Rehan Ayaz, og:description: A visual portfolio website that showcases a construction and real estate group’s projects and services., og:image: https://personal-teal-eta.vercel.app/assets/images/projects/legacy-building/legacy-laptop-mobile-mockup.webp, og:url: https://personal-teal-eta.vercel.app/projects/legacy-building-group, twitter:card: summary_large_image, twitter:title: Legacy Building Group - Case Study & Deliverables \| Rehan Ayaz, twitter:description: A visual portfolio website that showcases a construction and real estate group’s projects and services., twitter:image: https://personal-teal-eta.vercel.app/assets/images/projects/legacy-building/legacy-laptop-mobile-mockup.webp |
| Image issues | 65 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 27 missing intrinsic dimension pairs; 2 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, CreativeWork; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects/codenest-online

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects/codenest-online |
| Page title | CodeNest Online - Case Study & Deliverables \| Rehan Ayaz (56 characters) |
| Meta description | An e-learning platform built with Tutor LMS and WooCommerce, with a student dashboard, course enrollment, and secure payments. (126 characters) |
| H1 | CodeNest Online |
| Canonical URL | https://personal-teal-eta.vercel.app/projects/codenest-online |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: CodeNest Online - Case Study & Deliverables \| Rehan Ayaz, og:description: An e-learning platform built with Tutor LMS and WooCommerce, with a student dashboard, course enrollment, and secure payments., og:image: https://personal-teal-eta.vercel.app/assets/images/projects/codenest/codenest.webp, og:url: https://personal-teal-eta.vercel.app/projects/codenest-online, twitter:card: summary_large_image, twitter:title: CodeNest Online - Case Study & Deliverables \| Rehan Ayaz, twitter:description: An e-learning platform built with Tutor LMS and WooCommerce, with a student dashboard, course enrollment, and secure payments., twitter:image: https://personal-teal-eta.vercel.app/assets/images/projects/codenest/codenest.webp |
| Image issues | 65 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 27 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, CreativeWork; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /projects/shabelle-capital

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/projects/shabelle-capital |
| Page title | Shabelle Capital - Case Study & Deliverables \| Rehan Ayaz (57 characters) |
| Meta description | A responsive financial services website for Shabelle Bank, with clear information on branches, investments, and digital banking. (128 characters) |
| H1 | Shabelle Capital |
| Canonical URL | https://personal-teal-eta.vercel.app/projects/shabelle-capital |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Shabelle Capital - Case Study & Deliverables \| Rehan Ayaz, og:description: A responsive financial services website for Shabelle Bank, with clear information on branches, investments, and digital banking., og:image: https://personal-teal-eta.vercel.app/assets/images/projects/shabelle/shabelle-bank.webp, og:url: https://personal-teal-eta.vercel.app/projects/shabelle-capital, twitter:card: summary_large_image, twitter:title: Shabelle Capital - Case Study & Deliverables \| Rehan Ayaz, twitter:description: A responsive financial services website for Shabelle Bank, with clear information on branches, investments, and digital banking., twitter:image: https://personal-teal-eta.vercel.app/assets/images/projects/shabelle/shabelle-bank.webp |
| Image issues | 65 images; 0 missing alt; 15 empty alt (decoration must be reviewed); 27 missing intrinsic dimension pairs; 2 >300KB; 0 srcset |
| Internal links | 21 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, CreativeWork; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /blog/scalable-web-architectures-nextjs-react

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/blog/scalable-web-architectures-nextjs-react |
| Page title | Building Enterprise Scalable Web Architectures with Next.js 15 & React 19 \| Rehan Ayaz (86 characters) |
| Meta description | An in-depth architectural guide exploring Server Components, Streaming SSR, and edge rendering strategies for high-traffic enterprise applications. (147 characters) |
| H1 | Blog Details |
| Canonical URL | https://personal-teal-eta.vercel.app/blog/scalable-web-architectures-nextjs-react |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Building Enterprise Scalable Web Architectures with Next.js 15 & React 19 \| Rehan Ayaz, og:description: An in-depth architectural guide exploring Server Components, Streaming SSR, and edge rendering strategies for high-traffic enterprise applications., og:image: https://personal-teal-eta.vercel.app/assets/images/blog/image-5.png, og:url: https://personal-teal-eta.vercel.app/blog/scalable-web-architectures-nextjs-react, twitter:card: summary_large_image, twitter:title: Building Enterprise Scalable Web Architectures with Next.js 15 & React 19 \| Rehan Ayaz, twitter:description: An in-depth architectural guide exploring Server Components, Streaming SSR, and edge rendering strategies for high-traffic enterprise applications., twitter:image: https://personal-teal-eta.vercel.app/assets/images/blog/image-5.png |
| Image issues | 39 images; 0 missing alt; 13 empty alt (decoration must be reviewed); 36 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 24 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, BlogPosting; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /blog/modern-headless-cms-wordpress-supabase

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/blog/modern-headless-cms-wordpress-supabase |
| Page title | Modern Headless CMS Integration: WordPress, Strapi & Supabase \| Rehan Ayaz (74 characters) |
| Meta description | How to decouple the WordPress backend to leverage its world-class editorial interface while rendering ultra-fast frontends with React and Supabase. (147 characters) |
| H1 | Blog Details |
| Canonical URL | https://personal-teal-eta.vercel.app/blog/modern-headless-cms-wordpress-supabase |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Modern Headless CMS Integration: WordPress, Strapi & Supabase \| Rehan Ayaz, og:description: How to decouple the WordPress backend to leverage its world-class editorial interface while rendering ultra-fast frontends with React and Supabase., og:image: https://personal-teal-eta.vercel.app/assets/images/blog/image-2.png, og:url: https://personal-teal-eta.vercel.app/blog/modern-headless-cms-wordpress-supabase, twitter:card: summary_large_image, twitter:title: Modern Headless CMS Integration: WordPress, Strapi & Supabase \| Rehan Ayaz, twitter:description: How to decouple the WordPress backend to leverage its world-class editorial interface while rendering ultra-fast frontends with React and Supabase., twitter:image: https://personal-teal-eta.vercel.app/assets/images/blog/image-2.png |
| Image issues | 39 images; 0 missing alt; 13 empty alt (decoration must be reviewed); 36 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 24 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, BlogPosting; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /blog/full-stack-performance-optimization-core-web-vitals

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/blog/full-stack-performance-optimization-core-web-vitals |
| Page title | Full-Stack Performance Optimization & Core Web Vitals Deep-Dive \| Rehan Ayaz (76 characters) |
| Meta description | Mastering Largest Contentful Paint (LCP), Interaction to Next Paint (INP), and Cumulative Layout Shift (CLS) for peak Google search visibility. (143 characters) |
| H1 | Blog Details |
| Canonical URL | https://personal-teal-eta.vercel.app/blog/full-stack-performance-optimization-core-web-vitals |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Full-Stack Performance Optimization & Core Web Vitals Deep-Dive \| Rehan Ayaz, og:description: Mastering Largest Contentful Paint (LCP), Interaction to Next Paint (INP), and Cumulative Layout Shift (CLS) for peak Google search visibility., og:image: https://personal-teal-eta.vercel.app/assets/images/blog/image-4.png, og:url: https://personal-teal-eta.vercel.app/blog/full-stack-performance-optimization-core-web-vitals, twitter:card: summary_large_image, twitter:title: Full-Stack Performance Optimization & Core Web Vitals Deep-Dive \| Rehan Ayaz, twitter:description: Mastering Largest Contentful Paint (LCP), Interaction to Next Paint (INP), and Cumulative Layout Shift (CLS) for peak Google search visibility., twitter:image: https://personal-teal-eta.vercel.app/assets/images/blog/image-4.png |
| Image issues | 39 images; 0 missing alt; 13 empty alt (decoration must be reviewed); 36 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 24 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, BlogPosting; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

### /blog/building-production-ready-ai-agents-llms

| Check | Actual result |
| --- | --- |
| URL | https://personal-teal-eta.vercel.app/blog/building-production-ready-ai-agents-llms |
| Page title | Engineering Production-Ready AI Agents and LLM Integrations \| Rehan Ayaz (72 characters) |
| Meta description | A practical guide to designing robust tool-calling agents, state management, and real-time streaming architectures using modern LLM APIs. (137 characters) |
| H1 | Blog Details |
| Canonical URL | https://personal-teal-eta.vercel.app/blog/building-production-ready-ai-agents-llms |
| Indexability | index, follow; lang=en |
| Open Graph / Twitter | og:title: Engineering Production-Ready AI Agents and LLM Integrations \| Rehan Ayaz, og:description: A practical guide to designing robust tool-calling agents, state management, and real-time streaming architectures using modern LLM APIs., og:image: https://personal-teal-eta.vercel.app/assets/images/blog/image-1.png, og:url: https://personal-teal-eta.vercel.app/blog/building-production-ready-ai-agents-llms, twitter:card: summary_large_image, twitter:title: Engineering Production-Ready AI Agents and LLM Integrations \| Rehan Ayaz, twitter:description: A practical guide to designing robust tool-calling agents, state management, and real-time streaming architectures using modern LLM APIs., twitter:image: https://personal-teal-eta.vercel.app/assets/images/blog/image-1.png |
| Image issues | 39 images; 0 missing alt; 13 empty alt (decoration must be reviewed); 36 missing intrinsic dimension pairs; 1 >300KB; 0 srcset |
| Internal links | 24 links; broken=[]; missing fragments=[] |
| Schema status | JSON parsed: BreadcrumbList, BlogPosting; semantic/rich-result eligibility not externally validated |
| HTML semantics | Duplicate IDs=[]; empty headings=[]; heading skips=[] |
| Technical issues | See SEO-002, SEO-007, SEO-008, SEO-010, SEO-013 and global issue groups |
| Page audit status | Initial HTML and local HTTP checked; interactive/mobile behavior not browser-tested |

## 5. Performance Report

| Check | Desktop | Mobile |
| --- | --- | --- |
| Lighthouse Performance | Not measured | Not measured |
| Lighthouse Accessibility | Not measured | Not measured |
| Lighthouse Best Practices | Not measured | Not measured |
| Lighthouse SEO | Not measured | Not measured |
| LCP <=2.5s | Not measured | Not measured |
| INP <=200ms | Not measured | Not measured |
| CLS <=0.1 | Not measured | Not measured |
| FCP <=1.8s | Not measured | Not measured |
| TTFB <=0.8s | Not measured | Not measured |
| Speed Index <=3.4s | Not measured | Not measured |

Lighthouse is not installed in project dependencies; no package installation or browser session was started. Runtime performance, visual regression and keyboard testing remain unverified. No lab or field scores are invented. Field INP and real-user CWV require suitable real-user data; a local Lighthouse score cannot establish these.

| Production JS file | Bytes |
| --- | --- |
| assets\index-DipnXXSp.js | 336295 |
| assets\vendor-react-MbPgMGPp.js | 180877 |
| assets\vendor-gsap-Chqb2E31.js | 122261 |
| assets\AdminApp-D16M7jt0.js | 85220 |
| assets\SearchPerformance-DaapS3jd.js | 69791 |

Potential bottlenecks: large initial application/vendor JS, both script-tag GSAP and imported GSAP, Google Fonts stylesheet and jsDelivr icon font, multiple global stylesheets, CMS fetch gate, large image inventory, animations and video. Actual unused bytes, CPU cost, render-blocking impact and layout shifts are not measured. Chunking exists for React/GSAP/Three and lazy admin/search features. A large bundle is a profiling candidate, not proof all of its bytes are unused.

## 6. Recommended Fixing Order

| Order | Issue | Severity | Dependency |
| --- | --- | --- | --- |
| 1 | SEO-001 Unknown detail routes return a successful app shell | High | Approval; preserve UI; verify affected routes and semantics |
| 2 | SEO-006 Custom select lacks complete keyboard interaction | High | Approval; preserve UI; verify affected routes and semantics |
| 3 | SEO-002 Public CSS and JS bypass minification | Medium | Approval; preserve UI; verify affected routes and semantics |
| 4 | SEO-003 Source discovery files name the future domain | Medium | Approval; preserve UI; verify affected routes and semantics |
| 5 | SEO-005 Blog listing invents a shared publication date | Medium | Approval; preserve UI; verify affected routes and semantics |
| 6 | SEO-007 CMS failure silently prerenders defaults | Medium | Approval; preserve UI; verify affected routes and semantics |
| 7 | SEO-008 Client entry waits for content fetch before rendering React | Medium | Approval; preserve UI; verify affected routes and semantics |
| 8 | SEO-010 Images lack intrinsic width and height | Medium | Approval; preserve UI; verify affected routes and semantics |
| 9 | SEO-012 Large rendered image resources | Medium | Approval; preserve UI; verify affected routes and semantics |
| 10 | SEO-004 No llms.txt in production output | Low | Approval; preserve UI; verify affected routes and semantics |
| 11 | SEO-009 Standalone pricing schema lacks a specific priced offer | Low | Approval; preserve UI; verify affected routes and semantics |
| 12 | SEO-011 Heading levels skip hierarchy | Low | Approval; preserve UI; verify affected routes and semantics |
| 13 | SEO-013 Metadata length needs editorial review | Low | Approval; preserve UI; verify affected routes and semantics |

## 7. Limitations and External Verification

Untested: Google indexing/rankings/impressions/clicks, Search Console coverage, backlinks, real-user CWV, production headers/TLS/compression/cache behavior, external-link reachability, external image/font reachability, Google rendering, Rich Results eligibility, browser console/network errors, mobile overflow/touch targets/readability, manual keyboard navigation, complete W3C nesting validation, contrast and axe checks. External links were inventoried but deliberately not requested under the local-project-only scope. Header names in code are configuration evidence, not live response evidence. No untested item is marked passed.

## 8. Routing, Discovery and Indexability

Canonical inventory above includes seven primary routes, four service details, ten projects and four blog articles. Additional configured routes: /index.html, /portfolio, /portfolio/:slug, /projects/:legacySlug (client redirect), /admin/*, /dashboard/*, and wildcard 404. Utility files: /robots.txt, /sitemap.xml, /404.html, /__app.html and /error.html. Admin/auth/private routes should stay non-indexable; wildcard errors should return HTTP 404 and noindex. Public __app shell has no fallback robots metadata until React runs; direct utility-shell indexing requires review. robots disallows /admin/ and /dashboard/ but not exact roots; noindex headers remain important. Vercel cleanUrls/trailingSlash settings are declared but not executed by the Node checker.

Public graph discovery: all canonical routes are available in generated sitemap; existing internal-target checks resolve. External URLs and internal links are captured in evidence.json. No exhaustive parameter/case/slash HTTP matrix or incoming-link graph was run; orphan status is not claimed passed. Relative asset and anchor evidence is in each page table. CMS publication changes require rebuilding static pages and sitemap.

## 9. Heading, Images and Linking Review

A single H1 was found for each content route. Skipped levels and empty headings are recorded separately. Empty decorative alt is valid and was not automatically treated as an error. Missing intrinsic dimensions are a CLS risk rather than proof of an observed shift. Hero.jsx correctly uses eager loading and fetchpriority=high. Image resizing, responsive sources and encoding need visual verification before changes. Header/footer use real anchors/React Links; breadcrumbs are generated in InnerPageLayout. Existing external blank-target links mostly declare noopener/noreferrer; exceptions are identified automatically if found.

## 10. React Rendering and Structured Data

PageMetadata.jsx produces route metadata during prerendering and replaces marked head nodes on client navigation. build/prerender.js writes clean .html pages, sitemap, robots and 404. src/prerender.jsx enumerates content slugs and restricts slug syntax. JSON syntax is checked on every generated route; schema types reflect actual portfolio content. FAQPage markup does not establish Google rich-result eligibility. Organization, LocalBusiness, Product and invented rating/review markup are not added. Date consistency and pricing context are documented as issues. Runtime metadata transitions were inspected in code, not executed in a browser.

## 11. Accessibility and Mobile Review

Initial HTML includes lang=en and viewport width=device-width. Source has responsive CSS/media queries, labelled navigation, decorative image alt and some form labels. Those are static implementation facts, not a mobile usability pass. CustomSelect keyboard and label association is a confirmed code issue. Full rendered accessible-name, focus trap/order, touch-target and overflow verification remains pending. Duplicate IDs/empty headings are evaluated in generated HTML above; hidden modal content can affect semantic scans.

## 12. Security and Technical Configuration

Node server sets X-Content-Type-Options, Referrer-Policy and X-Frame-Options and uses HTML no-cache versus asset max-age=3600. Vercel config explicitly sets private-route X-Robots-Tag but not the full Node security-header set. CSP and Permissions-Policy are not declared in the inspected Vercel config; their absence is not automatically an SEO defect and policies must not be added blindly. 0 source-map files found in dist. VITE_ values are public by design; Supabase public key is not a service-role secret. A comprehensive credential leakage audit was not performed and secrets are not reproduced. HTTPS/mixed-content behavior, compression and hosting caches require production verification.

## 13. International SEO

English single-language site: lang=en present. Hreflang/return links/country-specific alternate URLs are not applicable to the current declared route structure. No multilingual schema or hreflang is invented.

## 14. Approval Gate and Verification Record

Historical audit approval gate (subsequently approved): reports only. Website source, styling, content, images, animations, dependencies and hosting configuration were not edited. Build output was regenerated for audit. Fixes require explicit user approval. SEO-FIX-LOG.md and SEO-FINAL-REPORT.md are intentionally not created because no fixing phase has begun. Evidence: fresh npm run build; scratch/seo-crawl-check.py; scratch/seo-http-check.mjs; scratch/seo-complete-audit/evidence.json. Browser/Lighthouse gaps remain open verification work, not passed checks.

## 15. Approved Fix Status

# Approved Technical SEO Changes - Final Local Status

December 3, 2026. User approved technical fixes, explicitly excluding future-domain source references and dummy blog content/dates. This is a local implementation report, not a live deployment certificate.

| Issue | Current status | Result and limits |
| --- | --- | --- |
| SEO-001 | Verified locally | Unknown detail slugs return 404/noindex in the Node server; Vercel broad detail rewrites removed. Existing project aliases retained. Vercel deployment behavior remains unverified; new CMS routes on static hosting require a rebuild. |
| SEO-002 | Verified | Production-only esbuild minification for slick.css and button-motion.js; source assets unchanged. |
| SEO-003 | Not Applicable - user accepted | Future-domain source references retained by explicit instruction. Production default stays on the active Vercel origin. |
| SEO-004 | Verified | Build generates llms.txt with all 25 existing canonical content routes. |
| SEO-005 | Not Applicable - user accepted | Dummy blog content and shared dates intentionally left unchanged. Blog route/HTTP technical behavior remains included in SEO-001. |
| SEO-006 | Partially Fixed | Added keyboard selection, Escape/Tab dismissal, trigger IDs for labels, listbox relationships and name/email accessible names. Build/static markup pass; interactive keyboard and assistive-technology verification pending. |
| SEO-007 | Fixed - code reviewed | Configured CMS fetch failures now abort prerendering rather than silently publish defaults. Successful default build verified; a simulated failing CMS integration was not executed. |
| SEO-008 | Fixed - code reviewed | Default content renders immediately without the network gate; configured CMS builds embed an escaped public snapshot for immediate rendering. Fetch refresh remains enabled. Browser startup/performance comparison pending. |
| SEO-009 | Verified | Removed unsupported standalone PriceSpecification semantics; pricing now uses a truthful WebPage schema and keeps visible prices unchanged. |
| SEO-010 | Open - visual verification required | No blanket dimension attributes added: CSS and dynamic image sizing need per-image browser comparison to preserve the design. No CLS improvement is claimed. |
| SEO-011 | Verified in HTML | Refund subheading changed from h5 to h4; existing explicit refund typography selector now uses the class on h4. Text unchanged. Pixel comparison remains unverified. |
| SEO-012 | Open - performance review required | The 300KB flag is a review threshold, not a measured CWV failure. Artwork/encoding has not been replaced or recompressed without visual measurement. |
| SEO-013 | Partially Fixed | Service detail titles shortened and descriptions use the existing service short descriptions. Other length flags remain editorial review items; dummy blog metadata left unchanged. No automatic arbitrary truncation. |

## Verification

Fresh production build; local 25-route HTTP crawl; metadata/H1/canonical/schema and 223 local asset / 29 destination checks. Additional checks cover unknown dynamic slug 404/noindex responses, llms entries, minified production file equivalence, absence of generic dynamic Vercel rewrites, unique alias redirects, select label relationships and private shell noindex. Detailed command output is retained in the chat. No Lighthouse score, interactive keyboard pass, visual-regression pass or live deployment pass is claimed.

## Files changed in this approved phase

- server/index.js: validate published detail slug before successful app fallback.
- vercel.json: static detail routing and preservation of existing project aliases.
- build/prerender.js: minification, llms, public snapshot for configured CMS and utility noindex.
- src/prerender.jsx: fail safely on configured CMS fetch failure.
- src/main.jsx: remove initial rendering network gate with matching public data.
- src/components/Contact.jsx: keyboard and accessible labelling support.
- src/components/TermsModal.jsx and public/assets/css/terms-modal.css: refund heading semantics with explicit existing styling preserved.
- src/pages/PricingPage.jsx: truthful page schema.
- src/pages/ServiceDetailPage.jsx: page-specific service metadata using existing text.

## Remaining work

Image dimensions and large-image review remain open, with browser/visual measurement needed before design-safe changes. Interactive keyboard, startup performance and mobile/desktop visual comparisons remain unverified. Static Vercel CMS publishing needs rebuilds for newly added routes. No hosting/domain settings, assets/imagery, blog dummy dates or visible marketing copy were changed. No deployment was made. The current Vercel host stays the default; rehanayaz.com remains the future launch override.
