// Kutello Services & Pricing 2027. All rates in CAD before applicable taxes.
// Comparison rows use Basic, Advanced, Premium order throughout.
const launchSupport = [
  ['Revision rounds', '1', '2', '3'],
  ['Bug support after launch', '14 days', '30 days', '60 days']
];
export const retainerTerms = 'Monthly retainers start with a three-month commitment. We bill each month in advance. Unused hours and deliverables do not carry over.';
export const disciplines = [
  {
    id: 'digital', name: 'Digital Experiences', image: 'portal', scene: 0,
    label: 'Web design, Shopify & website management',
    description: 'We design and build websites and Shopify stores around the tasks your customers need to complete. We also help your team keep the site current after launch.'
  },
  {
    id: 'marketing', name: 'Marketing & Growth', image: 'broadcast', scene: 1,
    label: 'Email marketing & paid media',
    description: 'We plan campaigns around a specific audience and action. We use results from email, Google Ads and Meta Ads to refine the message and improve conversion.'
  },
  {
    id: 'creative', name: 'Creative & Content', image: 'aperture', scene: 2,
    label: 'Design, campaign creative & video production',
    description: 'We carry your visual identity from a product interface to a campaign. Our work includes graphic design, digital advertising creative and video production.'
  },
  {
    id: 'technology', name: 'Technology & Automation', image: 'conduit', scene: 0,
    label: 'AI, workflow automation & integrations',
    description: 'We identify where your team repeats work or loses information between tools. We advise on technical options and build integrations, business tools and custom web applications.'
  }
];

export const services = [
  {
    id: 'web-development', name: 'Web Design & Development', group: 'digital',
    headline: 'Websites built to evolve.',
    intro: 'We design and develop responsive websites that help visitors find what they need and give your team a practical way to manage content.',
    focus: 'From first visit to inquiry',
    approach: 'We start with the pages your customers rely on. We map the steps from a first visit to an inquiry, then review the navigation, content and page layouts with you before development.',
    delivery: 'We build the agreed pages and content management system (CMS), populate the site and test key tasks on phones and larger screens. We review how your team will edit the site before launch.',
    options: 'Basic covers template setup and content population. Advanced adds custom sections and development to a template. Premium includes bespoke web design and development.',
    package: 'Web Development', prices: ['$2,500+', '$6,500+', '$15,000+'],
    comparison: [
      ['Pages', 'Up to 5', 'Up to 10', 'Up to 20'],
      ['Section types', 'Up to 8 existing', 'Up to 15 reusable', 'Up to 25 custom'],
      ['Custom sections', 'Separate quote', 'Up to 3 standard', 'As agreed'],
      ['CMS training', '30 minutes', '1 hour', '2 hours'],
      ...launchSupport,
      ['Estimated timeline', '1–3 weeks', '3–6 weeks', '6–10 weeks']
    ],
    terms: 'You supply the copy and images. All packages include deployment. We quote extra sections, features and integrations separately.',
    rates: [['Web design', '$60/hour'], ['Custom development', '$150/hour']]
  },
  {
    id: 'e-commerce', name: 'E-commerce & Shopify', group: 'digital', image: 'signal',
    headline: 'A clearer path to checkout.',
    intro: 'We build Shopify stores and refine existing storefronts so customers can compare products, choose the right options and complete a purchase.',
    focus: 'Product discovery',
    approach: 'We review your catalogue, the questions customers ask and the way your team manages products. Those details guide the structure of collections, product pages and the cart.',
    delivery: 'We configure or customize the storefront, build the agreed sections and test the shopping journey across screen sizes. We walk through product updates with your team.',
    options: 'Basic applies your branding to an existing theme. Advanced adds custom sections and filtering. Premium includes a bespoke design and Shopify theme.',
    package: 'E-commerce Development', prices: ['$4,000+', '$9,000+', '$20,000+'],
    comparison: [
      ['Content pages', 'Up to 5', 'Up to 10', 'Up to 20'],
      ['Sections', 'Existing theme', 'Up to 5 custom', 'Up to 20 custom'],
      ['Initial products', '25', '100', '250'],
      ['Initial collections', '5', '15', '30'],
      ['Standard apps', 'Up to 3', 'Up to 5', 'Up to 10'],
      ['Training', '1 hour', '2 hours', '3 hours'],
      ...launchSupport,
      ['Estimated timeline', '2–4 weeks', '4–8 weeks', '8–12 weeks']
    ],
    terms: 'You supply usable product data, copy and images. We scope Shopify Plus, wholesale and headless stores, custom apps, enterprise integrations and complex migrations separately.'
  },
  {
    id: 'website-management', name: 'Website Management', group: 'digital', image: 'span',
    headline: 'Support after launch.',
    intro: 'We keep your site current as your products, services and priorities change. Choose ongoing management for planned improvements or maintenance for routine technical care.',
    focus: 'Planning regular updates',
    approach: 'We review the site with you and agree on priorities. A product launch might call for new pages and graphics, while an established site may need technical updates and checks.',
    delivery: 'We plan the work against the agreed scope, make the changes and test the affected pages. We review completed work and outstanding requests with you before planning the next round.',
    options: 'All production work counts towards your monthly management hours, including content and product updates, design changes and development. We bill additional development at $150/hour.',
    prices: ['$750/mo', '$1,500/mo', '$3,000/mo'], details: ['4 service hours', '8 service hours', '16 service hours'],
    comparison: [
      ['Activity report', 'Monthly', 'Monthly', 'Every two weeks'],
      ['Strategy meeting', 'None', 'Monthly', 'Every two weeks'],
      ['Acknowledgement of requests', '2 business days', '1 business day', '4 business hours']
    ],
    note: 'Acknowledgement times apply to management requests. The time to resolve an issue depends on the work involved.',
    maintenance: {
      name: 'Website Maintenance', prices: ['$250/mo', '$500/mo', '$1,000/mo'],
      description: 'Maintenance includes uptime, security and performance monitoring, backup monitoring where supported and a monthly report. We quote new features, major upgrades and redesigns separately.',
      comparison: [
        ['Updates and health checks', 'Monthly', 'Every two weeks', 'Weekly'],
        ['Minor technical fixes per month', '1 hour', '2 hours', '4 hours'],
        ['Technical SEO monitoring', 'No', 'Yes', 'Yes'],
        ['Priority support', 'No', 'Yes', 'Yes']
      ]
    }
  },
  {
    id: 'email-marketing', name: 'Email Marketing', group: 'marketing', image: 'relay',
    headline: 'Email with a clear purpose.',
    intro: 'We plan, write, design and deliver email campaigns that give customers a reason to stay in touch, from a first welcome to a timely product update.',
    focus: 'Timing and audience',
    approach: 'We review your audience and agree on a monthly calendar. We decide which messages need a scheduled campaign and where an automated sequence, such as a welcome series, makes sense.',
    delivery: 'We prepare copy and layouts for review, set up the emails and test links before sending. We look at clicks and the actions people take afterwards to guide the next campaign.',
    options: 'Choose a monthly campaign volume that fits your publishing schedule. We confirm automation requirements when we plan the work.',
    prices: ['$1,500/mo', '$2,800/mo', '$4,200/mo'], details: ['4 campaigns', '8 campaigns', '12 campaigns'],
    comparison: [
      ['A/B tests per month', 'None', 'Up to 2', 'Up to 4'],
      ['Existing automation flows', 'None', 'Up to 3', 'Up to 6'],
      ['New automated emails per month', 'None', '1', '2'],
      ['Revisions per email', '1', '2', '2'],
      ['Report and strategy meeting', 'Monthly', 'Monthly', 'Every two weeks']
    ],
    terms: 'We work with Klaviyo, Mailchimp, Omnisend, HubSpot, Brevo and ActiveCampaign. Platform subscriptions and sending fees are separate.'
  },
  {
    id: 'paid-media', name: 'Paid Media', group: 'marketing',
    headline: 'Advertising with clear direction.',
    intro: 'We plan and manage Google Ads and Meta Ads around an agreed budget and a specific goal, such as a qualified inquiry or a purchase.',
    focus: 'Choosing what to measure',
    approach: 'We define the audience, decide what counts as a conversion and review where people arrive after clicking an ad. We use these decisions to recommend a channel and campaign structure.',
    delivery: 'We set up campaigns, review creative and monitor spending. Our reports explain performance against your objectives, the adjustments we made and what we recommend testing next.',
    options: 'Basic covers Google Ads or Meta Ads. Advanced covers both platforms. Premium provides comprehensive management across both.',
    prices: ['$750/mo', '$1,500/mo', '$2,500+/mo'], details: ['Google or Meta', 'Google and Meta', 'Full management of both'],
    comparison: [
      ['Active campaigns', 'Up to 2', 'Up to 5', 'Up to 10'],
      ['Static ads per month, where applicable', 'Up to 4', 'Up to 8', 'Up to 16'],
      ['Performance report', 'Monthly', 'Every two weeks', 'Weekly'],
      ['Strategy meeting', 'Monthly', 'Monthly', 'Every two weeks']
    ],
    terms: 'You pay Google or Meta directly for advertising. Our management fees are separate. Premium management costs $2,500 per month or 15% of monthly advertising spend, whichever is greater.'
  },
  {
    id: 'design', name: 'Design & Creative', group: 'creative', image: 'sequence',
    headline: 'A consistent visual identity.',
    intro: 'We design product interfaces, graphics and advertising assets that make your brand recognizable across your website, campaigns and digital products.',
    focus: 'Designing for each format',
    approach: 'We review your visual guidelines and the context for each piece. For an interface, we map the steps a person needs to take. For a campaign, we agree on the message and formats first.',
    delivery: 'We share layouts for feedback and check legibility at the intended sizes. Depending on the project, you receive wireframes, interactive Figma prototypes, reusable design components or finished campaign graphics.',
    options: 'Bring us a single design task or involve us throughout a product release or campaign. We confirm the deliverables and estimated hours before we start.',
    rates: [['Product and UI/UX design', '$60/hour'], ['Graphic design', '$60/hour']]
  },
  {
    id: 'video-production', name: 'Video Production', group: 'creative',
    headline: 'A story in focus.',
    intro: 'We plan and produce short-form videos for digital campaigns and brand hero videos that introduce your business, product or service.',
    focus: 'Planning the shoot',
    approach: 'We agree on the audience, central idea and channels before planning the shots. We confirm filming requirements and delivery schedules when we scope the project.',
    delivery: 'Each bundle includes pre-production, high-end standard editing, colour grading, captions and royalty-free music. Each finished video runs 30–90 seconds.',
    options: 'Choose a bundle for a series of short videos or request individual production services.',
    prices: ['$2,000', '$3,500', '$5,000'], details: ['4 videos', '8 videos', '12 videos'],
    terms: 'Short-form video prices are per bundle. We quote brand hero videos separately, starting at $1,500 for pre-production and one filming day. We bill post-production separately at $50/hour for the editing time required.',
    rates: [['Brand hero video', 'Starting at $1,500'], ['Video pre-production', '$500 flat'], ['Filming', '$1,000/day'], ['Video post-production', '$50/hour']]
  },
  {
    id: 'ai-automation', name: 'AI & Automation', group: 'technology',
    headline: 'Less repetitive work.',
    intro: 'We connect business tools, automate routine tasks and integrate AI chatbots to help customers find answers. We plan when a person should review or take over.',
    focus: 'Finding the right task to automate',
    approach: 'We trace one recurring task with your team. For example, a customer inquiry might require someone to copy the same details between two systems. A direct connection can remove that step.',
    delivery: 'We build and test the agreed workflow, integration or web application. For a standard chatbot, we configure your branding, instructions and knowledge base using content you supply. We test answers and set up a handoff to a person where the platform supports it.',
    options: 'The one-time chatbot fee includes website or store integration, training and 30 days of support for implementation bugs. We scope consulting, custom API integrations and applications separately.',
    terms: 'AI subscriptions, API usage, ongoing knowledge base updates and complex custom integrations fall outside the chatbot fee.',
    rates: [['AI chatbot integration', '$1,500']]
  }
];

export const packages = services.filter(s => s.prices).flatMap(s => {
  const row = {...s, name: s.package || s.name};
  return s.maintenance ? [row, {id:s.id, ...s.maintenance}] : [row];
});
export const rates = services.flatMap(s => (s.rates || []).map(([name, price]) => ({id:s.id, name, price})));
