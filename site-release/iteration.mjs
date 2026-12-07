import { escapeHtml } from './brand-config.mjs';

export const focusIndustries = {
  'real-estate': 'Real Estate',
  'financial-services': 'Financial Services',
  insurance: 'Insurance',
  automotive: 'Automotive Dealerships',
  hospitality: 'Restaurants',
  ecommerce: 'E-commerce',
  healthcare: 'Healthcare',
};

export function retired(path) {
  if (/^\/(?:blog|results)(?:\/|$)/i.test(path) || path === '/rss.xml') return true;
  const detail = path.match(/^\/industries\/([^/]+)\/?$/i);
  return Boolean(detail && !Object.hasOwn(focusIndustries, detail[1]));
}

export const erpCompanies = [
  ['Pacific World Corporation', 'https://www.pacificworldcorp.com/', 'Consumer products', 'pacific'],
  ['ATG Pharma', 'https://atgpharma.com/', 'Pharmaceutical manufacturing', 'atg'],
  ['Pion Inc.', 'https://www.pion-inc.com/', 'Life sciences and technology', 'pion'],
  ['Eaton Pet & Pasture', 'https://eatonpetandpasture.com/', 'Consumer goods and e-commerce', 'eaton'],
  ['Bulmann Dock & Lift', 'https://bulmanndock.com/', 'Manufacturing and distribution', 'bulmann'],
  ['Ace Indoor Golf', 'https://aceindoorgolf.com/', 'Technology and retail', 'ace'],
];

export const erpExpertise = [
  'Record-to-Report', 'Order-to-Cash', 'Procure-to-Pay', 'Financial Data Migration',
  'Inventory & Cost Accounting', 'ERP Implementation', 'Financial Systems Integration',
];

export const erpIntro = 'Our founding team brings hands-on experience across 50+ ERP implementations, spanning financial transformation, data migration, accounting automation and business process optimization.';

function capturedMain(original) {
  return original.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '') ?? '';
}

export function neutralizeRetiredLinks(markup) {
  return markup.replace(/<(?:a|link)\b[^>]*>/gi, tag => tag.replace(/\bhref="([^"]+)"/i, (attribute, href) => {
    const destination = href.startsWith('https://theautomators.ai/') ? new URL(href).pathname : href.split(/[?#]/)[0];
    if ((destination.startsWith('/') && retired(destination)) || /^(?:\/)?#(?:work|blog)$/.test(href)) {
      return 'data-lf-retired-href="' + escapeHtml(href) + '" hidden';
    }
    return attribute;
  }));
}

export function cleanLinks(markup) {
  return markup
    .replace(/<div class="nav-item"><a href="\/results\/"[^>]*>[\s\S]*?<\/a><div class="nav-dropdown">[\s\S]*?<\/div><\/div>(?=<div class="nav-item">)/g, '')
    .replace(/<div class="nav-item"><a href="\/blog\/"[^>]*>[\s\S]*?<\/a><\/div>/g, '')
    .replace(/<details><summary>Results<\/summary>[\s\S]*?<\/details>/g, '')
    .replace(/<li>\s*<a href="\/(?:blog|results)(?:\/|")[\s\S]*?<\/a>\s*<\/li>/g, '')
    .replace(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/gi, (match, href) =>
      (href.startsWith('/') && retired(href.split(/[?#]/)[0])) || /^(?:\/)?#(?:work|blog)$/.test(href) ? '' : match);
}

export function aboutMain() {
  return `<section class="hero about-hero"><div class="wrap about-hero-grid"><div><div class="eyebrow"><span class="eyebrow-dot"></span>About · Dallas, Texas</div><h1 class="display"><span class="line">Real people.</span> <span class="line">Real <em>automation.</em></span></h1><p class="lede">LeanForceAI builds practical AI and automation around the way teams already work. Our founders bring together enterprise ERP delivery, finance operations and hands-on AI engineering.</p><div class="hero-cta"><a href="/contact/" class="btn btn-dark btn-lg">Work with us <span aria-hidden="true">→</span></a><a href="/services/" class="btn btn-ghost btn-lg">Our services</a></div></div><div class="lf-erp-panel"><p class="lf-erp-number">50<span>+</span></p><h2>ERP implementations</h2><p>Prior professional experience across the founding team.</p><ul>${erpExpertise.map(item => '<li>' + escapeHtml(item) + '</li>').join('')}</ul></div></div></section>
  <section class="section section--band"><div class="wrap"><header class="section-head"><h2 class="section-title">Meet the <em>co-founders.</em></h2></header><div class="lf-founders"><article><p class="lf-founder-role">Co-founder &amp; CTO</p><h3>Ammar Khalid</h3><p>Ammar leads LeanForceAI’s technical direction, building AI systems for lead follow-up, reporting and operations. His background includes financial audit and business advisory, and he participated in the University of Waterloo’s Velocity Startup Foundry cohort.</p><a href="https://www.linkedin.com/in/ammar-khalid-automates/">Ammar’s professional profile</a></article><article><p class="lf-founder-role">Co-founder</p><h3>Irfan Bhimani</h3><p>Irfan brings 20+ years of SAP program and project delivery across order-to-cash, commerce and customer experience. He has led cross-functional teams and coordinated a 35-country rollout, with responsibility for delivery planning, governance and cutover.</p><p>His platform experience includes SAP S/4HANA, SAP Commerce Cloud and Salesforce.</p><a href="https://www.linkedin.com/in/irfan-bhimani/">Irfan Bhimani on LinkedIn</a></article></div></div></section>`;
}

export function industriesMain(original) {
  let number = 0;
  let main = capturedMain(original)
    .replace(/20(?:<!--\s*-->|\s)*industries/gi, '7 industries')
    .replace(/<dl class="svc-hero-stats">[\s\S]*?<\/dl>/, '<dl class="svc-hero-stats"><div><dt>7</dt><dd>Industries</dd></div><div><dt>28</dt><dd>Workflow examples</dd></div><div><dt>4</dt><dd>Examples per industry</dd></div></dl>')
    .replace(/<a href="\/industries\/([^/"]+)\/" class="svc-tile[^"]*"[^>]*>[\s\S]*?<\/a>/g, (card, key) => {
      if (!Object.hasOwn(focusIndustries, key)) return '';
      number++;
      return card.replace(/(<h3 class="svc-tile-title">)[\s\S]*?(<\/h3>)/, '$1' + focusIndustries[key] + '$2');
    })
    .replace(/<span>21<\/span>(?=<span class="svc-tile-aud">Everyone else)/, '<span>09</span>');
  if (number === Object.keys(focusIndustries).length) {
    const cardPattern = /<a href="\/industries\/([^/"]+)\/" class="svc-tile[^"]*"[^>]*>[\s\S]*?<\/a>/g;
    const cards = new Map([...main.matchAll(cardPattern)].map(match => [match[1], match[0]]));
    const ordered = Object.keys(focusIndustries).map((key, index) => cards.get(key).replace(/(<div class="svc-tile-meta"><span>)\d+/, (_, start) => start + String(index + 1).padStart(2, '0')));
    let index = 0;
    main = main.replace(cardPattern, () => index++ === 0 ? ordered.join('') + '<div class="svc-tile lf-industry-soon"><h3 class="svc-tile-title"><em>Coming soon.</em></h3><p class="svc-tile-desc">More industry playbooks are in development.</p></div>' : '');
  }
  return main;
}

export function contactMain(original) {
  return capturedMain(original)
    .replace(/<div class="contact-info-item"><div class="contact-info-label">Office<\/div>[\s\S]*?<\/div><\/div>/,
      '<div class="contact-info-item"><div class="contact-info-label">Location</div><a class="contact-info-value" href="https://www.google.com/maps/search/?api=1&amp;query=Dallas%2C+Texas" target="_blank" rel="noopener noreferrer">Dallas, Texas</a><div class="contact-info-sub">View on Google Maps <span aria-hidden="true">→</span></div></div>')
    .replace(/Calgary HQ/g, 'Dallas, Texas')
    .replace(/Calgary office, serving clients Canada-wide\./g, 'Based in Dallas, Texas.')
    .replace(/<label class="contact-consent">[\s\S]*?<\/label>/, '')
    .replace(/<div class="contact-turnstile"[^>]*><\/div>/, '')
    .replace(/ tool(?:name|description|paramdescription)="[^"]*"/g, '')
    .replace(/<form class="contact-form" noValidate=""/, '<form class="contact-form"');
}

export function bookMain(original, booking, phone) {
  const requestLink = '/contact/?intent=discovery-call#contact-form';
  const phoneLink = 'tel:' + phone.replace(/[^+\d]/g, '');
  const primaryLabel = booking ? 'Choose a time' : 'Request a discovery call';
  let main = capturedMain(original)
    .replace(/Free 30.minute consultation(?:<!--\s*-->|\s)*[·•](?:<!--\s*-->|\s)*No obligation/i, 'Free 30-minute consultation')
    .replace(/<span class="book-host">[\s\S]*?<\/span>/, '<span class="lf-book-logo"><img src="/brand/lf-symbol-white.png" alt="LeanForceAI" width="50" height="50"></span>')
    .replace(/<section class="section section-quotes"[^>]*>[\s\S]*?<\/section>/, '')
    .replace(/<button[^>]*class="book-embed book-embed-facade"[^>]*>[\s\S]*?<\/button>/,
      '<div class="lf-book-actions" id="discovery-booking"><div><h2>Automation discovery call</h2><p>30 minutes to discuss your workflow and plan a next step.</p></div>' +
      '<div class="lf-book-buttons"><a class="btn btn-dark" href="' + escapeHtml(booking || requestLink) + '">' + primaryLabel + ' <span aria-hidden="true">→</span></a>' +
      '<a class="btn btn-ghost" href="' + phoneLink + '">Call ' + escapeHtml(phone) + '</a></div></div>')
    .replace(/<a\b[^>]*href="https:\/\/api\.leadconnectorhq\.com[^"]*"[^>]*>[\s\S]*?<\/a>/g,
      booking ? '<a href="' + escapeHtml(booking) + '">booking page directly</a>' : '<a href="' + requestLink + '">discovery call request form</a>')
    .replace(/\bDo you work outside Calgary\?/g, 'Do you work outside Dallas?')
    .replace(/based in Calgary/g, 'based in Dallas, Texas')
    .replace(/About 30% of calls turn into projects\.[^<]*/g, 'We use the call to identify a practical next step.');
  if (booking) {
    main = main.replace('Pick a time below.', '<a href="#discovery-booking">Choose a time</a> in our booking calendar.')
      .replace('Mon to Fri, MST', 'Mon to Fri, 9 a.m.–5 p.m. Toronto time')
      .replace('Google Meet (link by email)', 'Google Meet link after booking')
      .replace('Use the calendar to choose a 30-minute slot that works for you. Mountain Time, evenings available.', 'Choose a 30-minute slot up to 60 days ahead. Book at least 4 hours in advance.')
      .replace(/<strong>After selecting a time<\/strong>[\s\S]*?(?=<\/span><\/p>)/, '<strong>After you book</strong>, Google Calendar will send a confirmation with your Google Meet link.')
      .replace(/<strong>Calendar not loading\?<\/strong>\s*Open our/, '<strong>Need help booking?</strong> Visit the');
  } else {
    main = main.replace('Pick a time below.', '<a href="' + phoneLink + '">Call</a> or <a href="' + requestLink + '">request a discovery call</a> to arrange a time.')
      .replace(/<strong>After selecting a time<\/strong>[\s\S]*?(?=<\/span><\/p>)/, '<strong>Before the call</strong>, share what you want to automate so we can come prepared.')
      .replace(/<strong>Calendar not loading\?<\/strong>\s*Open our/, '<strong>Prefer another way to reach us?</strong> Use our')
      .replace('Use the calendar to choose a 30-minute slot that works for you.', 'Contact us to arrange a 30-minute slot that works for you.');
  }
  return main;
}
