import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {disciplines, services, packages, rates, retainerTerms} from './catalogue.js';

const controls = await readFile(new URL('./controls.html', import.meta.url), 'utf8');
const icon = (name = 'arrow-up-right') => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const link = (href, label, cls = 'line-link', arrow) =>
  `<a class="${cls}" href="${href}">${label} ${icon(arrow)}</a>`;
const scroll = (id, label) => link('#'+id, label, 'scroll-mark icon-link', 'arrow-down');
const number = i => String(i + 1).padStart(2,'0');
const escape = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;');
const scenes = ['signal','relay','sequence'];
const artwork = {
  signal: 'A vermilion billboard with a pattern of black bars above a volcanic plain',
  relay: 'A silver radio telescope on a concrete base in a tidal inlet',
  sequence: 'Red glass set between staggered concrete fins on black gravel',
  portal: 'Red-edged concrete openings framing a mountain reflected in water',
  broadcast: 'A red flag with three black stripes blowing above a rocky coast',
  aperture: 'An oversized camera lens reflecting an inverted mountain range',
  conduit: 'Parallel steel pipes and a red cable crossing black basalt',
  span: 'A narrow red bridge linking two cliffs above a winding river'
};
const asset = name => `/assets/agency/${name}.webp`;
const portrait = name => asset('portrait/'+name);
const portraitMedia = '(max-aspect-ratio: 1/1)';
const image = (name, alt = '') => `<img src="${asset(name)}" alt="${alt}" width="1536" height="1024" loading="lazy">`;
const thumbnail = name => `<img src="${asset('menu/'+name)}" alt="" width="216" height="144" loading="lazy">`;
const brand = '<a class="wordmark" href="/" aria-label="Kutello home"><img src="/assets/kutello.svg" alt="Kutello" width="145" height="39"></a>';
const path = id => `/services/${id}/`;
const nav = `<a href="/services/" data-nav="services">Services <span class="nav-count">04</span></a>
    <a href="/about/" data-nav="about">About</a><a href="/contact/" data-nav="contact">Contact</a>`;

const header = `<header class="masthead">${brand}
  <span class="masthead-caption">CREATIVE. DIGITAL. TECHNOLOGY.</span>
  <nav class="header-nav" aria-label="Main navigation">${nav}
    <button id="menu-open" class="menu-toggle" aria-haspopup="dialog" aria-label="Open navigation"><span></span><span></span></button>
  </nav>
</header>`;
const menu = `<dialog class="site-menu" id="site-menu" aria-labelledby="menu-title">
  <div class="menu-head">${brand}<button id="menu-close" class="text-button">Close ${icon('x')}</button></div>
  <div class="menu-body">
    <div class="menu-intro"><p class="eyebrow">Kutello</p><h2 id="menu-title">Our<br>services.</h2>${link('/services/', 'Explore our services')}</div>
    <nav class="menu-worlds" aria-label="Services and agency">
      ${disciplines.map((d,i) => `<a class="menu-world" href="/services/#${d.id}"><span class="menu-number">${number(i)}</span><span>${escape(d.name)}</span>${thumbnail(d.image)}${icon()}</a>`).join('\n      ')}
      <div class="menu-small"><a href="/">Home</a><a href="/about/">About</a><a href="/pricing/">Pricing</a><a href="/contact/">Contact</a></div>
    </nav>
  </div>
</dialog>`;
function footer(contact) {
  return `<footer class="site-footer">
    <div class="footer-intro"><p class="eyebrow">${contact ? 'Planning your budget' : 'Let’s talk about what’s next.'}</p>
      ${contact ? link('/pricing/', 'View service options') : link('/contact/', 'Start a conversation')}</div>
    <a href="/" class="footer-wordmark" aria-label="Kutello home">KUTELLO</a>
    <div class="footer-bottom"><span>© KUTELLO 2026</span>
      <nav aria-label="Footer"><a href="/services/">Services</a><a href="/pricing/">Pricing</a><a href="/about/">About</a><a href="/contact/">Contact</a>
      ${link('#page-content','Back to top','back-top','arrow-up')}</nav>
      <span>CLEAR DIRECTION. LASTING VALUE.</span>
    </div>
  </footer>`;
}

async function page(route, kind, title, description, body, scene = 0) {
  const directory = '.' + route;
  await mkdir(directory, {recursive:true});
  const attributes = `data-page="${kind}" data-world="${scene}" data-site="kutello"`;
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
  <link rel="icon" type="image/svg+xml" href="/assets/kutello.svg">
  <link rel="preload" as="image" href="${background}" media="not all and ${portraitMedia}" fetchpriority="high">
  <link rel="preload" as="image" href="${portrait(scenes[scene])}" media="${portraitMedia}" fetchpriority="high">
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/editorial.css">
  <script src="/vendor/lucide.min.js" defer></script>
  <script type="module" src="/app.js"></script>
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
${controls}${menu}
</body>
</html>
`);
}

const slides = [
  ['Agency','Kutello','Creative &amp; technology agency', 'Digital work','with intent.', 'We help businesses reach customers through web design, development and marketing.', '/services/', 'Explore our services'],
  ['Services','What we do','Services &amp; pricing', 'From store','to inbox.', 'We build online stores and plan campaigns that bring customers back.', '/pricing/', 'View service options'],
  ['Approach','How we work','Working together', 'A clear','process.', 'We agree on scope and timing with you, then review the work together at each stage.', '/about/#process', 'Explore our approach']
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
   <a class="orbit-link" id="orbit-link" href="/contact/" aria-label="Get in touch with Kutello">${icon()}<span>GET IN TOUCH</span></a>
   <div class="hero-number" aria-hidden="true"><span id="large-index">01</span><span>/ 03</span></div>
   <div class="home-selector">
    <div class="selector-top"><span>EXPLORE KUTELLO</span>${link('#a-little-further','OUR APPROACH','icon-link','arrow-down')}</div>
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

const engagements = [
  ['Project work', 'For a launch or a rebuild, we agree on the scope, timeline and deliverables before work begins.', 'web-development'],
  ['Ongoing support', 'Reserve time each month for website improvements, creative work or campaign management.', 'website-management'],
  ['Specialized help', 'Bring us a specific task, such as connecting two systems or adding a chatbot to your site.', 'ai-automation']
];
const support = `<section class="notes-section paper">
  <div class="notes-heading"><div><p class="eyebrow">Ways to work together</p><h2 class="reveal">The right level<br>of support.</h2></div>${link('/pricing/','View service options')}</div>
  <div class="notes-grid">${engagements.map(([name,desc,id],i)=>`
    <a class="note-card reveal" href="${path(id)}">
      <div class="note-image">${image(scenes[i])}<span class="note-open">${icon()}</span></div>
      <p class="note-meta">${number(i)} / ${escape(services.find(s=>s.id===id).name)}</p><h3>${name}</h3><p class="note-deck">${desc}</p>
    </a>`).join('')}
  </div>
</section>`;

await page('/', 'home', 'Creative, Marketing & Technology Agency',
  'Kutello brings strategy, design, development and marketing together for businesses launching a website, growing an online store or improving how they work.',
  `${hero()}
<section class="home-passage" id="a-little-further" data-passage>
  <div class="passage-pin"><span class="eyebrow passage-kicker">Our approach</span>
    <h2 class="word-reveal">We start with<br>your business.</h2>
    <div class="passage-foot"><span class="eyebrow">Your goals, your customers and the work ahead.</span>${link('/about/#process','Explore our approach')}</div>
  </div>
</section>
<section class="destinations paper">
  <div class="section-heading"><p class="eyebrow">Services / 01–04</p><h2 class="reveal">Connected<br>expertise.</h2>
    <p class="section-note">Choose a single service or bring several disciplines together for one project.</p>
  </div>
  <div class="destination-grid">${disciplines.map((d,i)=>`
    <a class="destination-card reveal" href="/services/#${d.id}">
      <div class="destination-image">${image(d.image)}<span class="destination-open" aria-hidden="true">${icon()}</span></div>
      <div class="destination-meta"><span>${number(i)} / SERVICES</span><span>${escape(d.label)}</span></div>
      <h3>${escape(d.name)}</h3>
    </a>`).join('')}
  </div>
</section>
<section class="featured-note">
  <div class="feature-image">${image('span',artwork.span)}<span class="eyebrow">Kutello / Approach</span></div>
  <div class="feature-copy"><p class="eyebrow">Working with us</p><h2 class="reveal">A shared<br>plan.</h2>
    <p>We agree on what matters first, who makes each decision and when you’ll see the work. If priorities change, we talk through the effect on timing and cost before we adjust the plan.</p>
    ${link('/about/','About Kutello')}<span class="feature-index" aria-hidden="true">001</span>
  </div>
</section>
${support}`);

const processSteps = [
  ['Understand', 'We ask what you want to change, who it affects and what you’ve already tried.'],
  ['Define', 'Together we agree on the scope, budget, timeline and how we’ll judge the work.'],
  ['Create', 'We design, write and build in stages. You see the work early enough to influence the direction.'],
  ['Refine', 'We test the work, review your feedback and check the details against the agreed objectives.'],
  ['Evolve', 'After delivery, we can review results with you and plan improvements as your needs change.']
];

await page('/about/', 'about', 'About Kutello and Our Approach',
  'Explore Kutello’s approach to design, development, marketing and technology. See how we define a project, work with your team and plan support after delivery.',
  `<section class="about-hero paper">
    <p class="eyebrow">About Kutello</p><h1>How we work<br>with you.</h1>
    <div class="about-lead"><span class="about-asterisk" aria-hidden="true">${icon('sparkles')}</span>
      <p>Kutello brings strategy, design, development and marketing together around <em>your business.</em></p></div>
    ${scroll('the-idea','OUR PHILOSOPHY')}
  </section>
  <section class="about-idea" id="the-idea">
    <div class="about-image">${image('portal',artwork.portal)}</div>
    <div class="about-idea-copy"><p class="eyebrow">Our philosophy</p><h2 class="reveal">Purpose<br>comes first.</h2>
      <p>A request for a new website often starts with a more specific problem. Customers may struggle to compare products, or your team may spend hours updating a single page.</p>
      <p>We look at that problem together before deciding what to build. Sometimes a clearer product page or a simpler editing process is the right place to begin.</p>
    </div>
  </section>
  <section class="about-manifesto paper" id="process">
    <h2 class="eyebrow">Our process / From the first conversation to ongoing support</h2>
    <div class="beliefs">${processSteps.map(([step,desc],i)=>`
      <p class="reveal"><span>${number(i)}</span>${step}<small>${desc}</small></p>`).join('')}
    </div>
  </section>
  <section class="about-colophon">
    <div><p class="eyebrow">Collaboration</p><h2>Decisions<br>we share.</h2></div>
    <div class="colophon-copy">
      <p>You know your customers and the way your business runs. We explain the creative and technical choices, what each one costs and what it will take to maintain.</p>
      <p>We agree on review points and responsibilities so everyone knows what needs a decision and what happens next.</p>
      <p>Otherwhere is an interactive study of landscape, 3D objects and sound. You can pause the motion or turn on audio as you explore.</p>
      ${link('/otherwhere/', 'Explore Otherwhere')}
    </div>
  </section>
  ${support}`, 1);

function heading(category, title, label, text, jump) {
  return `<section class="journal-hero paper"><p class="eyebrow">${category}</p><h1>${title}</h1>
    <div><span>${label}</span><p>${text}</p></div>
    ${jump}</section>`;
}

await page('/services/', 'services', 'Digital Services for Businesses',
  'Explore Kutello’s web and Shopify development, email marketing, paid media, design, video production, AI integration and website support services.',
  `${heading('Kutello / 01–04','Our services.',link('/pricing/','View service options'), 'Start with a specific need or combine services. We’ll help you decide what to tackle first and where the work overlaps.', scroll('digital','BROWSE THE FOUR DISCIPLINES'))}
  ${disciplines.map((d,i)=>`<section id="${d.id}" class="behind-world paper">
    <div><p class="eyebrow">${number(i)} / ${escape(d.label)}</p><h2 class="reveal">${escape(d.name)}</h2></div>
    <div class="material-sheet"><p>${d.description}</p>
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
  `${heading('Kutello / Service options','Pricing.',link('/services/','Explore our services'),currency+' A plus sign indicates a starting price.', scroll('packages','COMPARE PACKAGES'))}
  <section class="notes-section paper pricing" id="packages">
    <div class="notes-heading"><div><p class="eyebrow">01 / Compare services</p><h2 class="reveal">Packages.</h2></div></div>
    <table class="rates comparison">
      <caption class="sr-only">Service packages and prices in Canadian dollars before tax</caption>
      <thead><tr><th scope="col">Service</th>${tierHeaders}</tr></thead>
      <tbody>${packages.map(p=>`<tr><th scope="row"><a href="${path(p.id)}">${p.name}</a></th>${tierNames.map((_,i)=>priceCell(p,i)).join('')}</tr>`).join('\n')}</tbody>
    </table>
    <div class="article-body">
      <section><h3>Project fees</h3><p>We confirm the fee once we agree on scope. We ask for a 50% deposit, 25% when you approve the design or implementation and the remaining 25% before launch. Timing depends on complexity, content, feedback and approvals.</p></section>
      <section><h3>Monthly services</h3><p>Campaign counts and allocated service hours are per month. ${retainerTerms}</p></section>
      <section><h3>Advertising budgets</h3><p>${ads.terms}</p></section>
      <section><h3>Video bundles</h3><p>${video.terms} ${video.delivery} We confirm filming locations, shoot days and delivery schedules during scoping.</p></section>
      <section><h3>Separate costs</h3><p>You pay for hosting, domains, themes, apps, subscriptions and licences separately. We quote copywriting, photography, video and branding separately unless included in the scope. Additional revisions and work outside the agreed scope carry extra fees.</p></section>
    </div>
  </section>
  <section class="behind-world paper">
    <div><p class="eyebrow">02 / Standalone services</p><h2 class="reveal">Individual<br>rates.</h2></div>
    ${rateRows(rates,true)}
  </section>`);

for (const service of services) {
  const d = disciplines.find(d=>d.id===service.group);
  const cover = service.image || d.image;
  const relatedRates = rates.filter(r=>r.id===service.id ||
    (service.id==='design' && r.name==='Web design') ||
    (service.id==='ai-automation' && r.name==='Custom development'));
  await page(path(service.id),'services',service.name,service.intro,
    `<article class="paper">
      <header class="article-heading">
        ${link('/services/#'+d.id,escape(d.name),'icon-link','arrow-left')}
        <p class="eyebrow">${escape(service.name)}</p>
        <h1><span class="sr-only">${escape(service.name)}. </span>${service.headline}</h1><p class="article-deck">${service.intro}</p>
      </header>
      <figure class="article-image">${image(cover,artwork[cover])}</figure>
      <div class="article-layout">
        <aside><p class="eyebrow">${escape(service.name)}</p><p>${currency}</p>
          ${link('/contact/','Discuss your project')}
        </aside>
        <div class="article-body">
          <section><h2>${service.focus}</h2><p>${service.approach}</p></section>
          <section><h2>What we deliver</h2><p>${service.delivery}</p></section>
          <section><h2>Service options</h2><p>${service.options}</p>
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
  `${heading('Kutello / Contact','Tell us what you<br>have in mind.',`<a class="contact-email" href="mailto:${email}">${email}</a>`, 'Tell us about your business and where you need support. We’ll review your inquiry and discuss next steps with you.', scroll('project','PREPARE AN INQUIRY'))}
  <section class="behind-world paper" id="project">
    <div><p class="eyebrow">Project inquiry</p><h2 class="reveal">Start a<br>conversation.</h2></div>
    <div class="material-sheet">
      <p id="draft-help">Email us directly or use these optional fields to prepare a draft. Review and send it in your email app.</p>
      <form id="inquiry" aria-describedby="draft-help" method="post" action="mailto:${email}" enctype="text/plain">
        <label>Name<input name="Name" autocomplete="name" maxlength="80"></label>
        <label>Company<input name="Company" autocomplete="organization" maxlength="100"></label>
        <label>Email address<input name="Email" type="email" autocomplete="email" maxlength="120"></label>
        <label>Website URL<input name="Website" type="url" autocomplete="url" maxlength="180"></label>
        <label>Service of interest<select name="Service"><option value="">Open to suggestions</option>
          ${services.map(s=>`<option>${escape(s.name)}</option>`).join('')}
          <option>Website Maintenance</option><option>Multiple services</option>
        </select></label>
        <label>Project details<textarea name="Project" rows="5" maxlength="800"></textarea></label>
        <label>Estimated budget (CAD)<input name="Budget" maxlength="80"></label>
        <label>Preferred timeline<input name="Timeline" maxlength="80"></label>
        <button type="submit" class="line-link">Open email draft ${icon()}</button>
        <p role="status"></p>
      </form>
    </div>
  </section>`, 2);
