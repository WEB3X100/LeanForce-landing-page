import { industryWorkflows } from './industry-workflows.mjs';
import { aboutMain, bookMain, cleanLinks, contactMain, erpCompanies, erpExpertise, erpIntro, focusIndustries, industriesMain, neutralizeRetiredLinks } from './iteration.mjs';
import { area, approvedForIndex, bookingCalendarUrl, brandName, canonicalOrigin, escapeHtml, heading, httpsUrl, isCity } from './brand-config.mjs';

const production = process.env.LEANFORCE_SITE_MODE === 'production';
export const inquiryEndpoint = production ? httpsUrl(process.env.LEANFORCE_INQUIRY_ENDPOINT) : '';
export const profile = {
  erpCompanies, erpExpertise, erpIntro, focusIndustries, industryWorkflows,
  phone: /^\+?[\d ().-]{7,24}$/.test(process.env.LEANFORCE_PHONE ?? '') ? process.env.LEANFORCE_PHONE : '+1 (469) 400-6863',
  email: /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(process.env.LEANFORCE_EMAIL ?? '') ? process.env.LEANFORCE_EMAIL : 'automation@leanforceai.com',
  booking: httpsUrl(process.env.LEANFORCE_BOOKING_URL) || bookingCalendarUrl,
  inquiry: process.env.LEANFORCE_NETLIFY_FORMS === '1' ? 'netlify' : inquiryEndpoint ? 'proxy' : null,
  socials: {
    linkedin: httpsUrl(process.env.LEANFORCE_LINKEDIN_URL),
    instagram: httpsUrl(process.env.LEANFORCE_INSTAGRAM_URL),
  },
};
const arrow = '<span aria-hidden="true">→</span>';
const siteDescription = 'LeanForceAI designs human-centered AI and business automation workflows.';
const socialImage = canonicalOrigin + '/brand/leanforceai-share.jpg';
const socialImageAlt = 'Toronto skyline and CN Tower at dusk';
const contactHref = '/contact/#contact-form';

function setPageMetadata(markup, metadata) {
  return markup.replace(/(<head\b[^>]*>)([\s\S]*?)(<\/head>)/i, (_, start, head, end) => {
    const remaining = head
      .replace(/<title>[^]*?<\/title>|<meta\b[^>]*(?:name|property)=["'](?:description|creator|publisher|og:[^"']+|twitter:[^"']+)["'][^>]*>|<link\b[^>]*rel=["'](?:canonical|image_src)["'][^>]*>/gi, '')
      .replace(/<link\b[^>]*https?:\/\/(?:www\.)?theautomators\.ai(?=[/:?#"'])[^>]*>/gi, '');
    const charset = remaining.match(/^\s*<meta\b[^>]*charset=[^>]*>/i)?.[0] ?? '';
    return start + charset + metadata + remaining.slice(charset.length) + end;
  });
}

export function robots(path, ok = true) {
  return production && ok && approvedForIndex(path) ? '' : 'noindex, nofollow';
}

export const canList = (path) => !production || approvedForIndex(path);

function header(title, description, label) {
  return `<section class="hero about-hero"><div class="wrap about-hero-grid"><div><div class="eyebrow"><span class="eyebrow-dot"></span>${escapeHtml(label)}</div><h1 class="display">${escapeHtml(title)}</h1><p class="lede">${escapeHtml(description)}</p></div></div></section>`;
}

function section(body, className = 'section section--band') {
  return `<section class="${className}"><div class="wrap">${body}</div></section>`;
}

function safeMain(path, routes, original) {
  if (path === '/industries/') return industriesMain(original);
  if (path === '/about/') return aboutMain();
  if (path === '/contact/') return contactMain(original);
  if (path === '/book/') return bookMain(original, profile.booking, profile.phone);
  if (path === '/mcp/') return header('MCP for automation planning.', 'A public LeanForceAI MCP endpoint is not available yet. Explore the website tools to size and prioritize a workflow.', 'Resources') +
    section('<a class="btn btn-dark" href="/tools/">Explore free tools ' + arrow + '</a> <a class="btn btn-ghost" href="/contact/">Talk through a workflow ' + arrow + '</a>');
  if (path === '/reviews/') return header('Client reviews.', 'Verified LeanForceAI reviews will appear here as they become available.', 'Reviews');
  if (path === '/privacy/') return header('Privacy notice.', 'How the inquiry and booking features handle information.', 'Privacy') +
    section('<div class="legal-section"><h2>Inquiries</h2><p>' + (profile.inquiry
      ? 'We use the contact details and message you submit to respond or arrange a call. On our public site, Netlify Forms processes and stores that information on our behalf. Please leave sensitive material out of the form.'
      : 'If you email LeanForceAI, we use the information you choose to share to respond to your inquiry.') + '</p><h2>Booking</h2><p>' + (profile.booking
      ? 'Selecting the booking link opens a separate calendar service. That service collects the details you enter to schedule the appointment. Check its privacy notice when you book.'
      : 'You can call or email LeanForceAI to arrange a discovery call.') + '</p>' + (profile.email ? '<a href="mailto:' + escapeHtml(profile.email) + '">Contact LeanForceAI about privacy</a>' : '') + '</div>');
  if (path === '/sms-consent/') return header('Text messaging.', 'Text messaging is unavailable through this site.', 'Contact');
  if (path === '/terms/') return header('Site terms.', 'Workflow examples are for discussion. Project scope and service terms are agreed separately.', 'Terms');
  if (path === '/locations/') return header('Service coverage.', 'Contact LeanForceAI to discuss project coverage and delivery options.', 'Coverage') +
    section('<a class="btn btn-dark" href="' + contactHref + '">Ask about coverage ' + arrow + '</a>');
  if (isCity(path)) return header(heading(path), 'LeanForceAI’s service coverage for this city is pending verification.', 'Coverage review') +
    section('<a class="btn btn-dark" href="/locations/">Service coverage ' + arrow + '</a>');
  if (path === '/__review/routes/') {
    const groups = Object.groupBy(routes, route => isCity(route) ? 'City routes pending coverage verification' : area(route));
    return header('Review all routes.', 'Browse captured page branches and LeanForceAI workflow examples.', 'Local review') +
      section(Object.entries(groups).map(([group, list]) => '<details><summary>' + escapeHtml(group) + ' (' + list.length + ')</summary><ul>' +
        list.map(route => '<li><a href="' + escapeHtml(route) + '">' + escapeHtml(route) + '</a></li>').join('') + '</ul></details>').join(''));
  }
  return '';
}

export function render(original, path, status, routes) {
  const freshMain = safeMain(path, routes, original);
  const scripts = [];
  let markup = original.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, script => {
    if (/^<script\b[^>]*src=["']https?:\/\//i.test(script)) return '';
    if (/^<script\b[^>]*type=["']application\/ld\+json["']/i.test(script)) {
      if (freshMain) return '';
      script = script.replace('application/ld+json', 'application/json');
    }
    if (freshMain && /src=["']\/_next\/|__next_f/.test(script)) return '';
    const index = scripts.push(script) - 1;
    return '<!-- preserved-script-' + index + ' -->';
  });
  if (freshMain) {
    markup = markup.replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/i, (_, start, end) => start + freshMain + end);
  }
  const title = status === 404 ? 'Page unavailable | LeanForceAI' : path === '/' ? 'LeanForceAI | Human touch amplified.' : heading(path) + ' | LeanForceAI';
  const escapedTitle = escapeHtml(title);
  const useCapturedRuntime = !freshMain;
  const iconPaths = {
    '/favicon.ico': '/brand/lf-favicon.ico',
    '/favicon-16x16.png': '/brand/lf-favicon-16.png',
    '/favicon-32x32.png': '/brand/lf-favicon-32.png',
    '/apple-touch-icon.png': '/brand/lf-favicon.png',
  };
  const canonical = canonicalOrigin + path;
  const sharing = {
    'og:type': 'website',
    'og:title': title,
    'og:description': siteDescription,
    'og:url': canonical,
    'og:site_name': brandName,
    'og:image': socialImage,
    'og:image:type': 'image/jpeg',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': socialImageAlt,
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': siteDescription,
    'twitter:image': socialImage,
    'twitter:image:alt': socialImageAlt,
  };
  const metadata = `<title>${escapedTitle}</title><meta name="description" content="${escapeHtml(siteDescription)}"><meta name="creator" content="${brandName}"><meta name="publisher" content="${brandName}"><link rel="canonical" href="${escapeHtml(canonical)}">` +
    Object.entries(sharing).map(([key, value]) => `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escapeHtml(value)}">`).join('');
  const tag = robots(path, status === 200);
  const schema = JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:brandName,url:canonicalOrigin,logo:canonicalOrigin+'/brand/lf-wordmark-dark.png', ...(profile.email && {email:profile.email}), ...(profile.phone && {telephone:profile.phone})});
  if (useCapturedRuntime) {
    const config = JSON.stringify({...profile, staticPage:false, title, canonical, schema:JSON.parse(schema), sharing}).replaceAll('<','\\u003c');
    const captured = production
      ? original.replace(/(<script\b[^>]*type=")application\/ld\+json(")/gi, '$1application/json$2')
      : original;
    return setPageMetadata(neutralizeRetiredLinks(captured), metadata)
      .replace(/<link\b[^>]*>/gi, link => link.replace(/href="([^"]+)"/i, (attribute, href) =>
        Object.hasOwn(iconPaths, href) ? 'href="' + iconPaths[href] + '"' : attribute))
      .replace('<a id="top"></a>', '<a id="top" aria-hidden="true" aria-label="Top of page"></a>')
      .replace(/<script\b[^>]*\bsrc=["']https?:\/\/[^>]*>\s*<\/script>/gi, '')
      .replace('</head>', '<script>window.__LEANFORCE__=' + config + ';</script><link rel="stylesheet" href="/__review/polish.css"><script defer src="/__review/client.js"></script></head>');
  }
  const pageConfig = `${tag ? '<meta name="robots" content="' + tag + '">' : ''}<link rel="icon" type="image/png" href="/brand/lf-favicon.png"><script type="application/ld+json" data-lf-schema>${schema}</script><script>window.__LEANFORCE__=${JSON.stringify({...profile, staticPage:Boolean(freshMain), title}).replaceAll('<', '\\u003c')};</script>`;
  markup = setPageMetadata(markup, metadata);
  markup = markup.replace(/<meta\b[^>]*name="robots"[^>]*>|<link\b[^>]*rel="(?:icon|shortcut icon|apple-touch-icon)"[^>]*>/gi, '');
  markup = markup.replace('<a id="top"></a>', '<a id="top" aria-hidden="true" aria-label="Top of page"></a>');
  if (freshMain) {
    markup = cleanLinks(markup)
      .replace(/\+1 \(866\) 335-9561/g, () => escapeHtml(profile.phone))
      .replace(/\+18663359561/g, () => profile.phone.replace(/[^+\d]/g, ''))
      .replace(/info@theautomators\.ai/gi, () => escapeHtml(profile.email))
      .replace(/The Automators(?: Inc\.)?/gi, brandName)
      .replace(/Calgary, Alberta, Canada/g, 'Dallas, Texas');
  }
  if (path === '/contact/') {
    markup = markup.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/i, footer =>
      footer.replace(/<a\b[^>]*href="https:\/\/[^"/]*(?:linkedin\.com|instagram\.com)\/[^"]*"[^>]*>[\s\S]*?<\/a>/gi, ''));
  }
  markup = markup.replace(/<!-- preserved-script-(\d+) -->/g, (_, index) => scripts[index]);
  return markup.replace('</head>', pageConfig + '<link rel="stylesheet" href="/__review/polish.css"><script defer src="/__review/client.js"></script></head>');
}
