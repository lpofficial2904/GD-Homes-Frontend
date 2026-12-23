# Public website colour theme

Applied the supplied blue/white real-estate reference palette across the public frontend. This changes colours and visual states, retaining the GD Homes logo, existing layout, property photographs, content, routes and form behaviour. Admin styles and database settings were not changed.

| Role | Colour |
|---|---|
| Primary/action blue | #0075D5 |
| Hover blue | #005FAE |
| Dark navy | #102B3D |
| White surface | #FFFFFF |
| Pale-blue surface | #F5F9FF |
| Selected/soft blue | #EAF3FF |
| Borders | #DCE7F5 |
| Secondary text | #516A83 |
| Soft-gold accent | #EFD19B |

Core variables are in app/globals.css. The shared CSS and hardcoded public-component colour values were migrated together, covering discovery filters, cards, property details, amenities, enquiry/listing dialogs, contact controls, mobile navigation, wishlist, about/contact pages, policy/blog pages, footer, loading/error screens and the generated social-sharing card. Hero overlays now use a blue/navy wash; primary actions use blue, with restrained gold accents on dark panels. Focus rings, hover and selected states follow the palette.

Validation: full ESLint and production build passed. Eight representative public routes returned 200 with headings. Initial desktop/mobile Lighthouse accessibility checks scored 97 and identified two contrast issues; both were corrected (owner-banner action and enquiry-header eyebrow). Final mobile-home and desktop-property checks both scored 100 for the weighted accessibility category, with no colour-contrast failure. The property run still reported existing non-scored accessible-name findings, so this is not full accessibility certification. Final evidence is in reports/design/blue-theme-verification.json, with a mobile rendering artifact in reports/design/blue-theme-mobile.jpg. No live deployment was performed.

## Company-page module follow-up

The initial migration missed the separate company-pages.module.css overrides. These are now bound to the shared palette instead of redefining green/gold tokens. Contact hero, seal, office panel/form and Our Story services, values, journey and closing sections follow the same theme. Only globals.css and company-pages.module.css are public CSS sources; both have been reviewed. No old green hex theme values remained in the scanned public TSX/CSS files. Production build passed. Desktop Contact and mobile Our Story Lighthouse accessibility checks both scored 100, with no failed contrast audit. Rendering artifact: reports/design/blue-theme-contact.jpg. These are local checks, not a deployment.
