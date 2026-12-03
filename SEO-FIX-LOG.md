# SEO Fix Log

Each issue retains its original ID. Original backup: scratch/seo-complete-audit/pre-audit-checkpoint.zip plus Git HEAD.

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
