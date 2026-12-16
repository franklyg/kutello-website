import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {disciplines, services, packages, rates, retainerTerms} from './catalogue.js';
import {clients, projects} from './portfolio.js';

// The static host caches styles, scripts and images for a year.
const revision = async file => {
  const hash = createHash('sha256').update(await readFile(file)).digest('hex').slice(0,10);
  return `/${file}?v=${hash}`;
};
const [editorialCSS, agencyCSS, appJS] = await Promise.all(
  ['editorial.css', 'agency.css', 'app.js'].map(revision)
);
const icon = (name = 'arrow-up-right') => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const link = (href, label, cls = 'line-link', arrow) =>
  `<a class="${cls}" href="${href}">${label} ${icon(arrow)}</a>`;
const scroll = (id, label) => link('#'+id, label, 'scroll-mark icon-link', 'arrow-down');
const number = i => String(i + 1).padStart(2,'0');
const escape = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;');
const scenes = ['signal','relay','sequence'];
const artwork = {
  signal: 'A headphone storefront open in a desktop design editor',
  relay: 'An email campaign for a desk lamp shown on a phone beside the product photograph',
  sequence: 'Slate blue colour swatches on a printed identity guide',
  portal: 'An architecture website shown side by side on a laptop and a phone',
  broadcast: 'Three running shoe posters on a concrete wall',
  aperture: 'A Kutello clapperboard and a cinema lens on a concrete worktop',
  conduit: 'An automated email sequence on a laptop screen',
  span: 'A studio wall with website layouts pinned above a worktable'
};
const imageNames = [
  ...Object.keys(artwork),
  ...scenes.map(name => 'portrait/' + name),
  ...[...scenes, ...disciplines.map(d => d.image)].map(name => 'menu/' + name)
];
const imageURLs = new Map(await Promise.all(imageNames.map(async name =>
  [name, await revision(`assets/agency/${name}.webp`)]
)));
const asset = name => imageURLs.get(name);
const portrait = name => asset('portrait/'+name);
const portraitMedia = '(max-aspect-ratio: 1/1)';
const image = (name, alt = '') => `<img src="${asset(name)}" alt="${alt}" width="1536" height="1024" loading="lazy">`;
const thumbnail = name => `<img src="${asset('menu/'+name)}" alt="" width="216" height="144" loading="lazy">`;
const logo = '<img src="/assets/kutello.svg" alt="Kutello" width="584" height="159">';
const brand = `<a class="wordmark" href="/" aria-label="Kutello home">${logo}</a>`;
const path = id => `/services/${id}/`;
const nav = `<a href="/about/" data-nav="about">About</a>
    <a href="/services/" data-nav="services">Services</a>
    <a href="/portfolio/" data-nav="portfolio">Portfolio</a>
    <a href="/pricing/" data-nav="pricing">Pricing</a>
    <a href="/contact/" data-nav="contact">Contact</a>`;
const header = `<header class="masthead">
  ${brand}
  <nav class="header-nav" aria-label="Main navigation">${nav}</nav>
  <button id="menu-open" class="menu-toggle" aria-haspopup="dialog" aria-label="Open navigation"><span></span><span></span></button>
</header>`;
const menu = `<dialog class="site-menu" id="site-menu" aria-labelledby="menu-title">
  <div class="menu-head">${brand}<button id="menu-close" class="text-button">Close ${icon('x')}</button></div>
  <div class="menu-body">
    <div class="menu-intro"><p class="eyebrow">Kutello</p><h2 id="menu-title">Our<br>services.</h2>${link('/services/', 'Explore our services')}</div>
    <nav class="menu-worlds" aria-label="Services and agency">
      ${disciplines.map((d,i) => `<a class="menu-world" href="/services/#${d.id}"><span class="menu-number">${number(i)}</span><span>${escape(d.name)}</span>${thumbnail(d.image)}${icon()}</a>`).join('\n      ')}
      <div class="menu-small"><a href="/">Home</a><a href="/about/">About</a><a href="/portfolio/">Portfolio</a><a href="/pricing/">Pricing</a><a href="/contact/">Contact</a></div>
    </nav>
  </div>
</dialog>`;
function footer(contact) {
  return `<footer class="agency-footer">
    <div class="paired footer-invite">
      <h2 class="display">${contact ? 'Planning your budget?' : 'Let’s talk about what’s next.'}</h2>
      <div class="copy">
        <p>${contact ? 'Compare project fees, monthly support and individual rates as you decide what to include in your project.' : 'Tell us what you’re building or what you’d like to improve. We’ll help you decide where to start.'}</p>
        ${contact ? link('/pricing/', 'View service options') : link('/contact/', 'Start a conversation')}
      </div>
    </div>
    <div class="paired footer-directory">
      <a href="/" class="footer-wordmark" aria-label="Kutello home">${logo}</a>
      <div class="footer-links">
        <nav aria-label="Agency"><p class="eyebrow">Agency</p>${nav}</nav>
        <nav aria-label="Service disciplines"><p class="eyebrow">Services</p>
          ${disciplines.map(d=>`<a href="/services/#${d.id}">${escape(d.name)}</a>`).join('\n          ')}
        </nav>
      </div>
    </div>
    <div class="footer-credit"><span>© Kutello 2026</span>
      ${link('#page-content','Back to top','icon-link','arrow-up')}
    </div>
  </footer>`;
}

async function page(route, kind, title, description, body, scene = 0, extras = {}) {
  const directory = '.' + route;
  await mkdir(directory, {recursive:true});
  const attributes = `data-page="${kind}" data-world="${scene}" data-site="kutello"${extras.bodyAttrs ? ' ' + extras.bodyAttrs : ''}`;
  const background = asset(scenes[scene]);
  await writeFile(directory+'index.html', `<!doctype html>
<html lang="en-CA">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#181816">
  <title>${escape(title)} | Kutello</title>
  <meta name="description" content="${escape(description)}">
  <meta property="og:title" content="${escape(title)} | Kutello">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Kutello">
  <meta property="og:locale" content="en_CA">
${extras.noindex ? '  <meta name="robots" content="noindex, nofollow">' : ''}
  <link rel="icon" type="image/svg+xml" href="/assets/kutello.svg">
  <link rel="preload" as="image" href="${background}" media="not all and ${portraitMedia}" fetchpriority="high">
  <link rel="preload" as="image" href="${portrait(scenes[scene])}" media="${portraitMedia}" fetchpriority="high">
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="${editorialCSS}">
  <link rel="stylesheet" href="${agencyCSS}">
  <script src="/vendor/lucide.min.js" defer></script>
  <script type="module" src="${appJS}"></script>
${extras.head || ''}
</head>
<body ${attributes}>
<a class="skip-link" href="#page-content">Skip to content</a>
<div class="landscape" id="landscape" data-scenes="${scenes.map(asset).join(' ')}" aria-hidden="true">
  <picture>
    <source media="${portraitMedia}" data-scenes="${scenes.map(portrait).join(' ')}" srcset="${portrait(scenes[scene])}">
    <img id="fallback" src="${background}" alt="" fetchpriority="high">
  </picture>
  <canvas id="world-canvas"></canvas><div class="landscape-shade"></div>
</div>
<div class="grain" aria-hidden="true"></div>
${header}
<main id="page-content" tabindex="-1" ${attributes}>
${body}
${footer(kind === 'contact')}
</main>
<div class="page-progress" aria-hidden="true"><i id="page-progress-fill"></i></div>
<div class="route-curtain" id="route-curtain" aria-hidden="true">
  <div class="route-panel">
    ${logo}
    <span id="route-label">Kutello</span>
  </div>
</div>
<p class="sr-only" id="announcement" aria-live="polite"></p>
${menu}
</body>
</html>
`);
}

const slides = [
  ['Agency','Who we are','Creative. Digital. Technology.', 'Digital experiences','built with intent.', 'Kutello brings strategy, design, development and marketing together to help businesses grow online.', '/services/', 'Explore our services'],
  ['Services','What we do','Services &amp; pricing', 'Websites, stores','and campaigns.', 'We build websites and online stores, then use email and paid media to bring customers back.', '/pricing/', 'View service options'],
  ['Approach','How we work','Working together', 'A clear plan','for every project.', 'We agree on scope, timing and budget with you, then review the work together at each stage.', '/about/#process', 'Explore our approach']
];
function hero() {
  const [,,category,first,last,description,href,cta] = slides[0];
  return `<section class="home-hero" data-home-hero>
   <div class="hero-copy" id="hero-copy">
    <p class="eyebrow"><span class="tiny-line"></span><span id="world-category">${category}</span></p>
    <h1 id="world-title"><span>${first}</span> <span>${last}</span></h1>
    <p class="hero-description" id="world-description">${description}</p>
    <a class="line-link enter-world" id="enter-world" href="${href}"><span>${cta}</span> ${icon()}</a>
   </div>
   <a class="orbit-link" id="orbit-link" href="/contact/" aria-label="Start a conversation with Kutello">${icon()}<span>Start a<br>conversation</span></a>
   <div class="hero-number" aria-hidden="true"><span id="large-index">01</span><span>/ 03</span></div>
   <div class="home-selector">
    <div class="selector-top"><span>EXPLORE KUTELLO</span>${link('#a-little-further','ABOUT THE AGENCY','icon-link','arrow-down')}</div>
    <nav class="world-options" aria-label="Agency overview">
    ${slides.map(([label,name,category,first,last,desc,href,action],i) => `
      <button class="world-option${i ? '' : ' is-active'}" data-select-world="${i}" ${i ? '' : 'aria-current="true"'}
        data-category="${category}" data-first="${first}" data-last="${last}" data-description="${desc}" data-href="${href}" data-cta="${action}">
        <img src="${asset('menu/'+scenes[i])}" alt="" width="72" height="48">
        <span><span class="option-index">${number(i)} / ${label.toUpperCase()}</span><span class="option-name">${name}</span></span>
      </button>`).join('')}
    </nav>
    <div class="world-arrows"><button data-direction="-1" aria-label="Previous slide">${icon('arrow-left')}</button><button data-direction="1" aria-label="Next slide">${icon('arrow-right')}</button></div>
   </div>
  </section>`;
}

const processSteps = [
  ['Understand', 'We ask what needs to change for your business and your customers.',
    'We look at how customers use your website, where they hesitate and which tasks take up your team’s time.'],
  ['Define', 'We agree on the scope, budget, timeline and how to measure progress.',
    'We turn those observations into a brief. You’ll know what’s included, what it costs and who will approve each stage.'],
  ['Create', 'We design, write and build in stages, sharing the work as it takes shape.',
    'We share early layouts, working pages or campaign drafts while there’s still time to change direction.'],
  ['Refine', 'We test the work and use your feedback to make the final adjustments.',
    'We test the tasks that matter most, from sending an inquiry to completing a purchase. We review the results with you before launch.'],
  ['Evolve', 'After launch, we can review results with you and plan the next improvements.',
    'If you need ongoing support, we review what customers do after launch and decide together which changes are worth making.']
];
function processSection(detailed = false) {
  return `<section class="agency-section paired paper process" id="process">
    <div><p class="eyebrow">Our process</p>
      <h2 class="display reveal">${detailed ? 'How we work with you.' : 'A clear process, from start to finish.'}</h2>${detailed ? link('/services/','Explore our services') : ''}
    </div>
    <ol class="step-list">${processSteps.map(([name,overview,detail],i)=>`
      <li class="reveal">
        <span class="eyebrow" aria-hidden="true">${number(i)}</span>
        <h3>${name}</h3><p>${detailed ? detail : overview}</p>
      </li>`).join('')}
    </ol>
  </section>`;
}

const engagements = [
  ['Project-based engagements', 'Launch a website, open a store or run a campaign with a defined scope, timeline and budget.', '/contact/', 'Discuss your project'],
  ['Ongoing partnerships', 'Reserve time each month for website improvements, creative work or campaign management.', '/pricing/#packages', 'Compare packages'],
  ['Specialized support', 'Bring us a specific task, such as connecting two systems or designing a set of ads.', '/pricing/#rates', 'View individual rates']
];
const support = `<section class="agency-section paper" id="engagements">
  <p class="eyebrow">Ways to work together</p>
  <h2 class="display reveal">The right level of support.</h2>
  <div class="support-grid">${engagements.map(([name,desc,href,cta],i)=>`
    <div class="reveal">
      <span class="eyebrow">${number(i)}</span><h3>${name}</h3><p>${desc}</p>
      ${link(href,cta)}
    </div>`).join('')}
  </div>
</section>`;

const marks = await Promise.all(clients.map(async ([slug,name]) =>
  `<li data-client="${slug}"><img src="${await revision('assets/clients/'+slug+'.webp')}" alt="${escape(name)}"></li>`
));
const clientBand = `<section id="clients" class="client-band" aria-label="Clients">
  <div class="band-heading">
    <h2 class="eyebrow">Clients we’ve worked with</h2>
    <button type="button" class="logo-toggle" aria-label="Pause scrolling logos" aria-pressed="false">
      ${icon('pause')}${icon('play')}
    </button>
  </div>
  <div class="logo-window">
    <div class="logo-track">
      <ul>${marks.join('')}</ul>
      <ul aria-hidden="true">${marks.join('')}</ul>
    </div>
  </div>
</section>`;

const projectURL = p => '/portfolio/'+p.slug+'/';
const workAssets = new Map(await Promise.all(projects.flatMap(p=>[p.slug,p.detail]).map(async name =>
  [name, await revision('assets/portfolio/'+name+'.webp')]
)));
const cover = (p, hero = false) => `<div class="work-art art-${p.slug}">
  <img src="${workAssets.get(p.slug)}" alt="${hero ? p.cover : ''}" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'}>
</div>`;
function workGrid(preview = false) {
  const tag = preview ? 'h3' : 'h2';
  return `<div class="work-grid">${projects.map((p,i)=>`
    <a class="work-card reveal" href="${projectURL(p)}">
      ${cover(p)}
      <p class="eyebrow">${number(i)} / ${p.sector}</p>
      <${tag}>${p.name} ${icon()}</${tag}>
      <p>${preview ? p.scope : p.summary}</p>${preview ? '' : '\n      <span class="work-read">Read case study</span>'}
    </a>`).join('')}
  </div>`;
}

const selectedWork = `<section id="portfolio" class="agency-section paper ruled">
  <div class="work-heading section-lead">
    <div><p class="eyebrow">Portfolio</p><h2 class="display reveal">Selected work.</h2></div>
    ${link('/portfolio/', 'View portfolio')}
  </div>
  ${workGrid(true)}
</section>`;

await page('/portfolio/', 'portfolio', 'Portfolio and Case Studies',
  'Explore Kutello’s custom Shopify development for NVGTN and website builds for Glass Warehouse and Bench Brewing Company.',
  `${heading('Portfolio','Selected work.', 'Three projects, from custom Shopify sections for a new collection to full websites for a glass supplier and a craft brewery.', link('/contact/','Discuss a project'))}
  <section class="paper portfolio-index" aria-label="Case studies">${workGrid()}</section>
  ${clientBand}`);

for (const [i,p] of projects.entries()) {
  const next = projects[(i+1) % projects.length];
  await page(projectURL(p), 'portfolio', p.name + ' Case Study', p.summary,
    `<article class="case-study paper">
      ${heading(link('/portfolio/', 'Portfolio', 'icon-link', 'arrow-left')+' / '+number(i), p.name, p.summary,
        link(p.url,'Visit website'))}
      ${cover(p,true)}
      <section class="paired agency-section">
        <div><p class="eyebrow">${p.sector}</p><h2 class="display reveal">${p.headline}</h2></div>
        <div class="copy">
          <p>${p.context}</p>
          <h3>${p.scope}</h3><p>${p.build}</p>
        </div>
      </section>
      <section class="case-focus paired agency-section">
        <figure>
          <div class="case-detail detail-${p.slug}"><img src="${workAssets.get(p.detail)}" alt="${p.detailAlt}" loading="lazy"></div>
          <figcaption>${p.caption} · ${p.name}</figcaption>
        </figure>
        <div class="copy">
          <p class="eyebrow">From the website</p>
          <h2 class="display reveal">${p.feature}</h2>
          <p>${p.observation}</p>
          <blockquote cite="${p.source}">“${p.quote}”</blockquote>
          ${link(p.source, p.name, 'icon-link')}
        </div>
      </section>
      <nav class="work-next" aria-label="Portfolio navigation">
        ${link('/portfolio/', 'All work', 'icon-link', 'arrow-left')}
        <a href="${projectURL(next)}"><span class="eyebrow">Next case study</span><span>${next.name} ${icon('arrow-right')}</span></a>
      </nav>
    </article>`);
}

await page('/', 'home', 'Creative, Marketing & Technology Agency',
  'Kutello brings strategy, design, development and marketing together for businesses launching a website, growing an online store or improving how they work.',
  `${hero()}
<section class="home-passage" id="a-little-further" data-passage>
  <div class="passage-pin paired">
    <div><p class="eyebrow">The agency</p><h2 class="display word-reveal">A considered approach to digital.</h2></div>
    <div class="copy">
      <p>We work with businesses launching their first website, improving an online store or trying to reach a new audience.</p>
      <p>We start with what matters most to you and your customers. That might mean making checkout simpler, explaining a new service or giving your team an easier way to update the site.</p>
      ${link('/about/','About Kutello')}
    </div>
  </div>
</section>
${clientBand}
<section class="agency-section paper" id="services">
  <div class="paired section-lead">
    <div><p class="eyebrow">Our services</p><h2 class="display reveal">Connected expertise.</h2></div>
    <div class="copy"><p>Choose one service or bring several together. For a new online store, we can build the storefront, film product videos and plan the first email campaign.</p>
      ${link('/services/','Explore our services')}
    </div>
  </div>
  <div class="discipline-grid">${disciplines.map((d,i)=>`
    <a class="discipline reveal" href="/services/#${d.id}">
      <div class="discipline-art">${image(d.image)}</div>
      <div class="discipline-title"><span class="eyebrow">${number(i)}</span><h3>${escape(d.name)}</h3>${icon()}</div>
      <p>${escape(d.label)}</p>
    </a>`).join('')}
  </div>
</section>
${selectedWork}
${processSection()}
<section class="agency-section paired feature" id="partnership">
  ${image('span',artwork.span)}
  <div class="copy">
    <p class="eyebrow">Why Kutello</p><h2 class="display reveal">Good work begins with a good partnership.</h2>
    <p>We agree on who’s responsible for each decision and when you’ll see the work. If priorities change, we explain the effect on timing and cost before we adjust the plan.</p>
    ${link('/about/#collaboration','How we work together')}
  </div>
</section>
${support}`);

function heading(category, title, text, action, jump = '') {
  return `<header class="journal-hero paired paper">
    <div class="title-block"><div class="eyebrow">${category}</div><h1>${title}</h1></div>
    <div class="copy"><p>${text}</p><div class="hero-actions">${action}${jump}</div></div>
  </header>`;
}

await page('/about/', 'about', 'About Kutello and Our Approach',
  'Explore Kutello’s approach to design, development, marketing and technology. See how we define a project, work with your team and plan support after delivery.',
  `${heading('About Kutello', 'A thoughtful approach to digital work.', 'Kutello is a creative and technology agency. We bring design, development and marketing together to help businesses reach customers and make their work easier to manage.', scroll('process','Our process'))}
  <section class="agency-section paired feature" id="the-idea">
    ${image('span',artwork.span)}
    <div class="copy">
      <p class="eyebrow">Our philosophy</p><h2 class="display reveal">Clarity informs everything we do.</h2>
      <p>A request for a new website often starts with a more specific problem. Customers may struggle to compare products, or your team may spend hours updating a single page.</p>
      <p>We look at that problem together before deciding what to build. Sometimes a clearer product page or a simpler editing process is the right place to begin.</p>
    </div>
  </section>
  ${processSection(true)}
  <section class="agency-section paired paper ruled" id="collaboration">
    <div><p class="eyebrow">Working together</p><h2 class="display reveal">Built on collaboration.</h2></div>
    <div class="copy">
      <p>You know your customers and the way your business runs. We explain the creative and technical choices, what each one costs and what it will take to maintain.</p>
      <p>At each review, we agree on what needs a decision, who will make it and what happens next.</p>
      ${link('/#engagements','Ways to work together')}
    </div>
  </section>
  <aside class="paired paper study">
    <p class="eyebrow">Interactive study</p>
    <div><p>Otherwhere explores how landscape, 3D objects and sound can work together on the web.</p>
      ${link('/otherwhere/', 'Explore Otherwhere')}</div>
  </aside>`, 1);

await page('/services/', 'services', 'Digital Services for Businesses',
  'Explore Kutello’s web and Shopify development, email marketing, paid media, design, video production, AI integration and website support services.',
  `${heading('What we do','Our services.', 'Start with a website, a campaign or a task you want to simplify. We’ll help you choose the right mix of creative, marketing and technical support.', link('/pricing/','View service options'), scroll('digital','Browse services'))}
  ${disciplines.map((d,i)=>`<section id="${d.id}" class="service-row paper">
    ${image(d.image)}
    <div>
      <p class="eyebrow">${number(i)} / ${escape(d.label)}</p>
      <h2 class="reveal">${escape(d.name)}</h2><p>${d.description}</p>
    </div>
    <div class="service-list">
      ${services.filter(s=>s.group===d.id).map(s=>link(path(s.id),escape(s.name))).join('\n      ')}
    </div>
  </section>`).join('\n')}`);

const currency = 'All prices are in Canadian dollars, excluding applicable taxes.';
const tierNames = ['Basic', 'Advanced', 'Premium'];
const priceCell = (p,i) => `<td data-tier="${tierNames[i]}">${p.prices[i]}${p.details ? `<small>${p.details[i]}</small>` : ''}</td>`;
const rateRows = (rows, linked) => `<table class="rates">
  <caption class="sr-only">Standalone service rates in Canadian dollars before tax</caption>
  <thead><tr><th scope="col">Service</th><th scope="col">Rate</th></tr></thead>
  <tbody>${rows.map(r=>`<tr><th scope="row">${linked ? `<a href="${path(r.id)}">${r.name}</a>` : r.name}</th><td>${r.price}</td></tr>`).join('\n')}</tbody>
</table>`;
const tierHeaders = tierNames.map(t=>`<th scope="col">${t}</th>`).join('');
function packageTable(p) {
  const scope = p.comparison ? `
    <details class="package-scope">
      <summary>Compare ${p.name.toLowerCase()} inclusions</summary>
      <table class="rates comparison">
        <caption class="sr-only">${p.name} package inclusions</caption>
        <thead><tr><th scope="col">Included</th>${tierHeaders}</tr></thead>
        <tbody>${p.comparison.map(([label,...cells]) => `
          <tr><th scope="row">${label}</th>${cells.map((cell,i)=>`<td data-tier="${tierNames[i]}">${cell}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
      ${p.note ? `<p>${p.note}</p>` : ''}
    </details>` : '';
  return `${p.description ? `<p>${p.description}</p>` : ''}
    <table class="rates">
      <caption>${escape(p.name)}</caption>
      <thead><tr>${tierHeaders}</tr></thead>
      <tbody><tr>${tierNames.map((_,i)=>priceCell(p,i)).join('')}</tr></tbody>
    </table>${scope}`;
}
const video = services.find(s=>s.id==='video-production');
const ads = services.find(s=>s.id==='paid-media');
await page('/pricing/', 'pricing', 'Service Packages & Pricing in CAD',
  'Compare Basic, Advanced and Premium service packages, monthly management fees, video bundles and standalone rates from Kutello in Canadian dollars.',
  `${heading('Service options','Pricing.',currency+' A plus sign indicates a starting price. Select a service to review what each option includes.', scroll('packages','Compare packages'),scroll('rates','Individual rates'))}
  <section class="agency-section paper pricing ruled" id="packages">
    <div class="price-heading"><div><p class="eyebrow">01 / Compare services</p><h2 class="display reveal">Packages.</h2></div>
      ${link('/services/','Explore our services')}</div>
    <table class="rates comparison">
      <caption class="sr-only">Service packages and prices in Canadian dollars before tax</caption>
      <thead><tr><th scope="col">Service</th>${tierHeaders}</tr></thead>
      <tbody>${packages.map(p=>`<tr><th scope="row"><a href="${path(p.id)}">${p.name}</a></th>${tierNames.map((_,i)=>priceCell(p,i)).join('')}</tr>`).join('\n')}</tbody>
    </table>
  </section>
  <section class="agency-section paper paired pricing ruled" id="rates">
    <div><p class="eyebrow">02 / Standalone services</p><h2 class="display reveal">Individual rates.</h2></div>
    ${rateRows(rates,true)}
  </section>
  <section class="agency-section paper paired pricing ruled" id="terms">
    <div><p class="eyebrow">03 / Terms</p><h2 class="display reveal">Planning your budget.</h2></div>
    <div class="terms-list">
      <section><h3>Project fees</h3><p>We confirm the fee once we agree on scope. We ask for a 50% deposit, 25% when you approve the design or implementation and the remaining 25% before launch. Timing depends on complexity, content, feedback and approvals.</p></section>
      <section><h3>Monthly services</h3><p>Campaign counts and allocated service hours are per month. ${retainerTerms}</p></section>
      <section><h3>Advertising budgets</h3><p>${ads.terms}</p></section>
      <section><h3>Video bundles</h3><p>${video.terms} ${video.delivery} We confirm filming locations, shoot days and delivery schedules during scoping.</p></section>
      <section><h3>Separate costs</h3><p>You pay for hosting, domains, themes, apps, subscriptions and licences separately. We quote copywriting, photography, video and branding separately unless included in the scope. Additional revisions and work outside the agreed scope carry extra fees.</p></section>
    </div>
  </section>`);

for (const service of services) {
  const d = disciplines.find(d=>d.id===service.group);
  const cover = service.image || d.image;
  const relatedRates = rates.filter(r=>r.id===service.id ||
    (service.id==='design' && r.name==='Web design') ||
    (service.id==='ai-automation' && r.name==='Custom development'));
  await page(path(service.id),'services',service.name,service.intro,
    `<article class="paper">
      ${heading(link('/services/#'+d.id,escape(d.name),'icon-link','arrow-left'),
        escape(service.name),service.intro,scroll('options','View service options'))}
      <figure class="article-image">${image(cover,artwork[cover])}</figure>
      <div class="article-layout">
        <aside><p class="eyebrow">${escape(service.name)}</p><p class="service-promise">${service.headline}</p>
          ${link('/contact/','Discuss your project')}
        </aside>
        <div class="article-body">
          <section><h2>${service.focus}</h2><p>${service.approach}</p></section>
          <section><h2>What we deliver</h2><p>${service.delivery}</p></section>
          <section id="options"><h2>Service options</h2><p>${service.options}</p>
            <p class="currency">${currency}</p>
            ${packages.filter(p=>p.id===service.id).map(packageTable).join('')}
            ${service.terms ? `<p>${service.terms}</p>` : ''}
            ${service.prices?.[0].endsWith('/mo') ? `<p>${retainerTerms}</p>` : ''}
            ${service.prices?.[0].endsWith('+') ? '<p>Timelines depend on complexity, content, feedback and approvals. Post-launch support covers defects in the agreed work. We quote new features separately.</p>' : ''}
            ${relatedRates.length ? rateRows(relatedRates,false) : ''}
            ${link('/pricing/','Compare all rates')}
          </section>
        </div>
      </div>
    </article>`, d.scene);
}

const email = 'KutelloMarketingSolutions@protonmail.com';
await page('/contact/', 'contact', 'Contact Kutello',
  'Tell us about your business, project and timeline. Contact Kutello about a website, campaign, creative project or technical integration.',
  `${heading('Contact Kutello','Tell us what you have in mind.', 'Share a little about your business, what you’re working towards and where you could use support. We’ll review your inquiry and discuss the next steps with you.', `<a class="contact-email" href="mailto:${email}">${email}</a>`)}
  <section class="agency-section paired paper ruled" id="project">
    <div>
      <p class="eyebrow">Project inquiry</p>
      <h2 class="display reveal">Start a conversation.</h2>
      <p id="draft-help">Email us directly or use these optional fields to prepare a draft. Review and send it in your email app.</p>
    </div>
    <form id="inquiry" aria-describedby="draft-help" method="post" action="mailto:${email}" enctype="text/plain">
      <label>Name<input name="Name" autocomplete="name" maxlength="80"></label>
      <label>Company<input name="Company" autocomplete="organization" maxlength="100"></label>
      <label>Email address<input name="Email" type="email" autocomplete="email" maxlength="120"></label>
      <label>Website URL<input name="Website" type="url" autocomplete="url" maxlength="180"></label>
      <label class="full">Service of interest<select name="Service"><option value="">Open to suggestions</option>
        ${services.map(s=>`<option>${escape(s.name)}</option>`).join('')}
        <option>Website Maintenance</option><option>Multiple services</option>
      </select></label>
      <label class="full">Project details<textarea name="Project" rows="4" maxlength="800"></textarea></label>
      <label>Estimated budget (CAD)<input name="Budget" maxlength="80"></label>
      <label>Preferred timeline<input name="Timeline" maxlength="80"></label>
      <button type="submit" class="line-link">Open email draft ${icon()}</button>
      <p class="full" role="status"></p>
    </form>
  </section>`, 2);

const cmsThemes = [
  {id: 'afterimage', name: 'Afterimage', summary: 'A cinematic homepage for image-led brands and studios.'},
  {id: 'deadset', name: 'Deadset', summary: 'A bold homepage for a strength club and performance brand.'},
  {id: 'offset', name: 'Offset', summary: 'A precise homepage for an architecture practice.'},
  {id: 'alder', name: 'Alder House', summary: 'A calm homepage for a lakeside inn and hospitality stay.'},
  {id: 'rivet', name: 'Rivet', summary: 'An industrial homepage for a steel fabrication workshop.'},
  {id: 'florelle', name: 'Florelle', summary: 'A soft homepage for a floral studio and event work.'},
];

await page('/themes/', 'themes', 'CMS Theme Library',
  'Private Kutello CMS theme library. Password required.',
  `${heading('CMS themes', 'Six homepage<br>designs.', 'A private collection of starter homepage templates. Open a design to preview it. Use Back to return here.', '')}
  <section class="agency-section paper ruled" id="themes-gate">
    <div class="paired themes-auth">
      <div>
        <p class="eyebrow">Private library</p>
        <h2 class="display">Enter the password<br>to continue.</h2>
      </div>
      <form id="themes-auth" class="themes-auth-form" autocomplete="current-password">
        <label>Password
          <input name="password" type="password" required maxlength="120" autocomplete="current-password">
        </label>
        <button type="submit" class="line-link">Unlock library ${icon()}</button>
        <p id="themes-status" role="status"></p>
      </form>
    </div>
  </section>
  <section class="agency-section paper ruled" id="themes-library" hidden>
    <div class="paired section-lead">
      <div>
        <p class="eyebrow">Theme library / 01–06</p>
        <h2 class="display reveal">Choose a design.</h2>
      </div>
      <div class="copy">
        <p>These templates are unchanged starter files for review. Open one in this tab, then use Back to return to the library.</p>
        <button type="button" class="text-button" id="themes-lock">Lock library ${icon('lock')}</button>
      </div>
    </div>
    <div class="themes-grid">
      ${cmsThemes.map((theme, index) => `
      <a class="theme-card reveal" href="/themes/files/${theme.id}.html">
        <div class="theme-image"><img src="/themes/thumbs/${theme.id}.webp" alt="" width="960" height="640" loading="lazy"></div>
        <div class="theme-meta"><span>${number(index)}</span><span>Homepage template</span></div>
        <h3>${escape(theme.name)}</h3>
        <p>${escape(theme.summary)}</p>
      </a>`).join('')}
    </div>
  </section>`, 2, {
    noindex: true,
    bodyAttrs: 'data-themes-unlocked="false"',
    head: '<script type="module" src="/themes/gate.js"></script>',
  });
