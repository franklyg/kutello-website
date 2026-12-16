# Kutello website content strategy

## Positioning and audience

Kutello brings strategy, design, technology and marketing together to create digital experiences that serve a clear purpose. We work with businesses establishing an online presence, improving an existing website or store, planning campaigns and simplifying operations.

A prospective client should understand the business need each service addresses, what we deliver, how we work together and how to begin a conversation. A client with a defined brief should be able to go straight to scope and prices.

The brand promise is **Clear direction. Thoughtful execution. Lasting value.** Show this through specific decisions, deliverables and limitations. Follow [Brand voice](BRAND-VOICE.md) for tone, terminology and Canadian English.

The website brief sets the public discipline names, positioning and brand promise. The 2027 brand guidelines preview uses different groupings and a different promise for collateral. Keep the website brief’s wording here. Both sources emphasize clarity, restraint and the existing website design system.

## Audit and content map

The starting project was OTHERWHERE, an interactive atlas. It had ten static pages, three WebP landscapes, WebGL scenes, generated ambient audio, a motion preference, a modal menu and animated navigation. There was no agency copy, service catalogue, pricing page, contact handler or live CMS. The Sanity and Prismic themes in the download archive are separate from the running site.

| Page or route | Purpose and editorial decision | Existing pattern |
| --- | --- | --- |
| `/` | Lead with “Digital experiences built with intent.” Introduce the agency and its audience, four disciplines, five steps, shared responsibilities and three ways to work together. Close with an invitation to get in touch. | Three scenes, short pinned introduction, client logo marquee, two-by-two service grid, three case studies, numbered process, studio photograph, three engagement columns and shared footer |
| `/about/` | Show how a business problem informs the work. Explain the decisions at each stage and what collaboration looks like. | Paired introduction, image and text, detailed process, collaboration and a separate interactive study |
| `/services/` | Help readers choose a discipline and service. The homepage, menu and footer link to the same four sections. | Four consistent rows pairing an image and explanation with links to individual services |
| `/services/<service>/` | Identify the service by name, then cover the client’s need, our approach, deliverables, options, rates and contact path. | Shared introduction, wide image, sticky contact link, ruled sections and expandable package comparisons |
| `/portfolio/` and `/portfolio/<client>/` | Introduce three projects and the scope of Kutello’s work for each business. | Three-column grid, client images, website features, source links and next project navigation |
| `/pricing/` | Compare seven package categories and nine separate rates. Explain project payments, monthly commitments and third-party costs. | Direct links to packages and individual rates, responsive tables and billing terms |
| `/contact/` | Offer direct email and an optional project brief. | Visible email address, labelled fields in pairs on larger screens, single column on phones and a draft button |
| `/otherwhere/` and `/otherwhere/about/` | Preserve the original homepage and project explanation separately from agency messaging. | Original atlas identity, navigation, interactions and assets |
| `/worlds/` and `/field-notes/` | Keep both original indexes and their six detail pages at their existing URLs. The menu and footer link back to Kutello. | Atlas preview, three interactive journeys, journal and three articles |

The atlas is presented as an interactive study. It carries no claim of a client relationship or commercial result. The portfolio is separate. Use the client-approved scope and keep quotations from client websites clearly attributed. Existing pages already answer the supported questions about scope and pricing.

### Design boundaries

Keep the original Arial and Helvetica stack, ink and paper colours, responsive gutter, scroll reveals, page transitions and reduced-motion behaviour. Use the same supplied SVG in the header, menu and footer. The footer links to the agency pages and each of the four disciplines. The original OTHERWHERE mark remains in the atlas.

The agency layout in [agency.css](agency.css) aligns headings, body copy and imagery to a shared pair of columns. The four service images use the same 16:9 crop and line up in rows. On phones they stack in reading order. The three engagement options use short text with aligned links. The homepage photos crossfade, with a still version for reduced motion.

Kutello uses [eight generated agency scenes](IMAGE-DIRECTION.md) to show a storefront in progress, a mobile campaign, identity proofs, responsive layouts, advertising, video production, automation and an empty studio. The scenes contain no people. The example projects are fictional. Keep them separate from any verified client work or team profiles. The eight service pages each have a distinct cover. Use deep charcoal (#18292F), slate blue (#315D70) and mist grey (#E8EFF0) for the imagery. Keep the interface colours unchanged. Otherwhere continues to use its three original landscapes.

## Service architecture

| Discipline | Dedicated pages | What belongs here |
| --- | --- | --- |
| [Digital Experiences](services/index.html#digital) | [Web Design & Development](services/web-development/index.html), [E-commerce & Shopify](services/e-commerce/index.html), [Website Management](services/website-management/index.html) | Responsive sites, CMS work, custom development, storefronts, ongoing improvements and separate maintenance |
| [Marketing & Growth](services/index.html#marketing) | [Email Marketing](services/email-marketing/index.html), [Paid Media](services/paid-media/index.html) | Campaign planning, email automation, Google Ads, Meta Ads, conversion optimization and reporting |
| [Creative & Content](services/index.html#creative) | [Design & Creative](services/design/index.html), [Video Production](services/video-production/index.html) | Graphic, product and UI/UX design, advertising assets, short-form videos and brand hero videos |
| [Technology & Automation](services/index.html#technology) | [AI & Automation](services/ai-automation/index.html) | Chatbots, business tools, workflow automation, API integrations, technical consulting and web applications |

Website management and maintenance share a page so readers can compare ongoing improvement hours with routine technical care. The two services have separate prices. Describe AI tools in terms of the task, the limits and the point where a person reviews or takes over.

## Partnership and action language

The homepage introduces **Understand**, **Define**, **Create**, **Refine** and **Evolve**. About shows the client decisions and review points at each stage. For a defined project, invite the reader to discuss a brief. For ongoing partnerships, link to packages. For specialized support, link directly to individual rates.

| Reader intent | Link or action | Destination |
| --- | --- | --- |
| Understand the offer | Explore our services | `/services/` |
| Review the process | Explore our approach | `/about/#process` |
| See options for one service | View service options | The service page’s `#options` section |
| Compare fees | View service options or Compare all rates | `/pricing/` |
| Choose recurring or one-time support | Compare packages or View individual rates | `/pricing/#packages` or `/pricing/#rates` |
| Discuss a need | Start a conversation, Get in touch or Discuss your project | `/contact/` |
| Prepare a message | Open email draft | The visitor’s email app, addressed to KutelloMarketingSolutions@protonmail.com |

The form has eight optional fields. It prepares an editable email with the details the visitor enters. The visitor must send the email. The page also displays the address for people without a configured email app. The website has no submission storage, email delivery confirmation or response-time promise.

## Approved pricing reference

Section 10 of the website brief defines the prices to publish. The amounts agree with `Kutello_Services_and_Pricing_2027_Refined.pdf` in the adjacent Kutello Documents folder. Use the 2027 catalogue for package details, limits and engagement terms. All figures are **Canadian dollars before applicable taxes**. A plus sign denotes a starting price. The live tables share the records in [scripts/catalogue.js](scripts/catalogue.js).

| Service | Basic | Advanced | Premium |
| --- | ---: | ---: | ---: |
| Web development | $2,500+ | $6,500+ | $15,000+ |
| E-commerce development | $4,000+ | $9,000+ | $20,000+ |
| Email marketing | $1,500/mo | $2,800/mo | $4,200/mo |
| Paid media | $750/mo | $1,500/mo | $2,500+/mo |
| Website management | $750/mo | $1,500/mo | $3,000/mo |
| Website maintenance | $250/mo | $500/mo | $1,000/mo |
| Video production | $2,000 | $3,500 | $5,000 |

- **Web development** ranges from template setup and content population through custom sections on a template to bespoke design and development.
- **Email marketing** includes 4, 8 or 12 campaigns each month. **Website management** allocates 4, 8 or 16 service hours each month.
- **Paid media** covers Google Ads or Meta Ads at Basic, both at Advanced and comprehensive management of both at Premium. Advertising spend is separate. The Premium fee is the greater of $2,500 per month or 15% of monthly advertising spend.
- **Video production** covers 4, 8 or 12 videos per bundle. Each finished video runs 30–90 seconds. Bundles include pre-production, high-end standard editing, colour grading, captions and royalty-free music. Confirm filming requirements and schedules during scoping.

| Standalone service | Rate |
| --- | ---: |
| AI chatbot integration | $1,500 |
| Brand hero video | Starting at $1,500 |
| Video pre-production | $500 flat |
| Filming | $1,000/day |
| Video post-production | $50/hour |
| Web design | $60/hour |
| Product and UI/UX design | $60/hour |
| Graphic design | $60/hour |
| Custom development | $150/hour |

The starting rate for a brand hero video includes pre-production and one filming day. Quote it separately and bill post-production at $50/hour according to the editing time required.

### Scope and billing

- Catalogue pages 2–3 cover the web and Shopify packages. Keep page counts, section limits, training, revisions and bug support with the service. Mark timelines as estimates. The client provides usable copy, imagery and product data. Additional features require separate scoping.
- Pages 4, 6 and 8 distinguish recurring campaigns, ad management and video bundles. Keep platform subscriptions, sending fees and advertising budgets separate. Clients pay advertising spend directly to the platforms.
- Pages 9–11 distinguish monthly management, maintenance, one-time AI integration and hourly support. Only management contracts specify acknowledgement times. Never apply those times to new inquiries or promise a resolution deadline. Standard chatbot integration includes training and 30 days of implementation bug support. Subscriptions, usage, content upkeep and complex integrations are separate.
- Page 12 sets the project payment schedule at 50% deposit, 25% at design or implementation approval and 25% before launch. Retainers are billed in advance with a three-month initial commitment. Unused hours and deliverables do not carry over. Hosting, licences and other third-party costs are separate.

## Maintenance and review

Edit portfolio entries in `scripts/portfolio.js`, the shared catalogue in `scripts/catalogue.js`, agency sections and page templates in `scripts/build.js` and shared playback markup in `scripts/controls.html`. Run `npm run build` to regenerate the public agency pages after editing the templates, styles or app script. The build adds a content hash to the URLs of the agency images, stylesheets and app script so returning visitors get the current files. Run `npm run build:static` to refresh the static export in `public/`. The ten atlas pages remain static and editable individually. Use `npm test` to check the generated pages and `npm run preview` for visual review. The project has no separate lint or type-check command.

Keep one meaningful H1, unique titles and descriptions, accurate Open Graph text, concise alternative text for meaningful images and descriptive in-page links. There was no existing structured data. Review the menu, keyboard focus, reduced motion, pricing on narrow screens and the draft recipient after changes.

### Future approvals

- Check any revised catalogue before changing rates or expanding inclusions. Confirm whether to publish the additional email, media and fixed-price development options on pages 5, 7 and 11. These fall outside the website brief’s public pricing tables.
- Confirm the public site origin and preferred social image before adding absolute sharing and canonical URLs.
- Obtain permission and evidence before publishing any client work, logos, outcomes, testimonials, team details, credentials or company history.
- Approve a delivery method and data handling terms before adding server-side submissions or a third-party form provider. A success message confirming receipt belongs only in a verified submission flow.
