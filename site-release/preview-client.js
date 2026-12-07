(() => {
  const profile = window.__LEANFORCE__;
  const path = location.pathname.replace(/\/?$/, '/');
  const copy = (element, value) => {
    if (element && element.textContent !== value) element.textContent = value;
  };
  const reveal = element => element?.setAttribute('data-lf-ready', '');
  const image = entry => '/brand/case-' + entry.art + '.webp';
  const caseUrl = entry => '/results/' + entry.slug + '/';
  const icons = {
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h3v12H4zm5 0h3v12H9z"/></svg>',
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2l9 6-9 6z"/></svg>',
  };

  function startSlideshow(hero) {
    if (!hero || hero.querySelector('.lf-hero-photos')) return;
    const gallery = document.createElement('div');
    gallery.className = 'lf-hero-photos';
    gallery.setAttribute('aria-hidden', 'true');
    hero.prepend(gallery);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const files = ['toronto-cn-tower', 'dallas-skyline', 'dubai-skyline', 'riyadh-skyline'];
    const slides = files.map((name, index) => {
      const photo = new Image();
      photo.alt = '';
      photo.decoding = 'async';
      photo.style.opacity = index === 0 ? '1' : '0';
      photo.src = '/brand/' + name + '-hero.webp';
      gallery.append(photo);
      return photo;
    });
    const button = document.createElement('button');
    button.className = 'lf-rotation-toggle';
    button.type = 'button';
    hero.append(button);
    let current = 0;
    let paused = false;
    let timer;
    let transition;

    function advance() {
      const next = (current + 1) % slides.length;
      const arriving = slides[next];
      if (!arriving.complete || !arriving.naturalWidth) return;
      const departing = slides[current];
      departing.style.zIndex = '0';
      arriving.style.zIndex = '1';
      arriving.style.opacity = '1';
      transition = arriving.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-in-out' });
      transition.onfinish = () => { departing.style.opacity = '0'; transition = undefined; };
      current = next;
    }
    function sync() {
      clearInterval(timer);
      if (reduced.matches) {
        transition?.cancel();
        transition = undefined;
        slides.forEach((photo, index) => { photo.style.opacity = index === 0 ? '1' : '0'; });
        current = 0;
      }
      if (!paused && !document.hidden && !reduced.matches) timer = setInterval(advance, 4000);
      button.setAttribute('aria-label', paused ? 'Play hero backgrounds' : 'Pause hero backgrounds');
      button.innerHTML = paused ? icons.play : icons.pause;
    }
    button.addEventListener('click', () => { paused = !paused; sync(); });
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  function brandLogos() {
    for (const link of document.querySelectorAll('a.brand')) {
      if (link.querySelector('.lf-wordmark')) continue;
      const mark = link.querySelector('.brand-mark-img');
      if (!mark) continue;
      mark.classList.add('lf-wordmark', 'lf-wordmark--dark');
      mark.src = '/brand/lf-wordmark-dark.png';
      const white = mark.cloneNode();
      white.classList.replace('lf-wordmark--dark', 'lf-wordmark--white');
      white.src = '/brand/lf-wordmark-white.png';
      mark.after(white);
      link.querySelector('.brand-word')?.setAttribute('hidden', '');
    }
    const mark = document.querySelector('.hero-stage svg.mark-svg');
    if (mark) {
      const replacement = new Image();
      replacement.alt = '';
      replacement.className = 'mark-svg lf-hero-mark';
      replacement.src = '/brand/lf-symbol-white.png';
      mark.replaceWith(replacement);
    }
  }

  function home() {
    const hero = document.querySelector('.hero--photo');
    if (hero && !hero.hasAttribute('data-lf-ready')) {
      const headline = hero.querySelector('.hero-h1');
      if (headline) headline.innerHTML = 'Human touch <em>amplified.</em>';
      const stats = [['33+','Years of combined expertise'],['1,100+','Systems implementations'],['100%','Human-centered design']];
      hero.querySelectorAll('.hero-ready > div').forEach((node, i) => {
        copy(node.querySelector('dt'), stats[i]?.[0]);
        copy(node.querySelector('dd'), stats[i]?.[1]);
      });
      copy(hero.querySelector('.eyebrow-full'), 'People, process & AI');
      copy(hero.querySelector('.eyebrow-short'), 'People, process & AI');
      const mobileCall = document.createElement('a');
      mobileCall.className = 'lf-mobile-hero-call';
      mobileCall.href = 'tel:' + profile.phone.replace(/[^+\d]/g, '');
      mobileCall.textContent = profile.phone;
      hero.querySelector('.hero-cta')?.after(mobileCall);
      startSlideshow(hero);
      reveal(hero);
    }
    const strip = document.querySelector('.trust-strip');
    if (strip && !document.querySelector('#erp-experience')) {
      const experience = document.createElement('section');
      experience.id = 'erp-experience';
      experience.className = 'section section--band lf-erp-experience';
      experience.setAttribute('aria-labelledby', 'lf-erp-heading');
      experience.innerHTML = '<div class="wrap"><header class="section-head"><h2 class="section-title" id="lf-erp-heading">Built on real-world <em>ERP experience.</em></h2><p class="section-sub"></p></header><ul class="lf-erp-expertise" aria-label="Core ERP expertise"></ul><div class="lf-carousel-head"><p>Selected organizations from the founders’ prior professional work</p><div class="lf-carousel-controls"><button type="button" aria-label="Previous companies" aria-controls="lf-company-list">←</button><button type="button" aria-label="Next companies" aria-controls="lf-company-list">→</button></div></div><ul class="lf-company-list" id="lf-company-list" tabindex="0" aria-label="Prior ERP experience"></ul></div>';
      copy(experience.querySelector('.section-sub'), profile.erpIntro);
      const expertise = experience.querySelector('.lf-erp-expertise');
      for (const skill of profile.erpExpertise) {
        const item = document.createElement('li');
        copy(item, skill);
        expertise.append(item);
      }
      const companies = experience.querySelector('#lf-company-list');
      for (const [name, url, industry, key] of profile.erpCompanies) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = url;
        const logo = new Image();
        logo.alt = '';
        logo.loading = 'lazy';
        logo.src = '/brand/erp-' + key + (['pacific','bulmann','eaton'].includes(key) ? '.png' : '.svg');
        const company = document.createElement('strong');
        copy(company, name);
        const label = document.createElement('span');
        copy(label, industry);
        logo.addEventListener('error', () => { logo.hidden = true; }, {once:true});
        link.append(logo, company, label);
        item.append(link);
        companies.append(item);
      }
      const controls = experience.querySelector('.lf-carousel-controls');
      const [previous, next] = controls.querySelectorAll('button');
      function updateControls() {
        const scrollable = companies.scrollWidth > companies.clientWidth + 2;
        controls.hidden = !scrollable;
        previous.disabled = companies.scrollLeft < 2;
        next.disabled = companies.scrollLeft + companies.clientWidth >= companies.scrollWidth - 2;
      }
      function move(direction) {
        const step = companies.firstElementChild.getBoundingClientRect().width + 12;
        companies.scrollBy({left:direction * step, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      }
      previous.addEventListener('click', () => move(-1));
      next.addEventListener('click', () => move(1));
      companies.addEventListener('scroll', updateControls, {passive:true});
      const observer = new ResizeObserver(updateControls);
      observer.observe(companies);
      (strip.closest('section') ?? strip).after(experience);
      strip.hidden = true;
      updateControls();
    }
  }

  function industryStack() {
    const section = document.querySelector('.home-ind');
    if (!section || section.hasAttribute('data-lf-industry-stack')) return;
    section.setAttribute('data-lf-industry-stack', '');
    section.id = 'home-industries';
    section.setAttribute('aria-labelledby', 'lf-industry-heading');
    section.innerHTML = '<div class="wrap lf-industry-layout"><header class="lf-industry-intro"><h2 class="section-title" id="lf-industry-heading">Automation by <em>industry.</em></h2><p>Explore the workflows we can connect for your team, from the first inquiry to the next human decision.</p><a class="btn btn-ghost" href="/industries/">See all industries <span aria-hidden="true">&rarr;</span></a></header><ul class="lf-industry-stack"></ul></div>';
    const stack = section.querySelector('.lf-industry-stack');
    for (const [index, workflow] of profile.industryWorkflows.entries()) {
      const card = document.createElement('li');
      card.className = 'lf-industry-card';
      card.style.setProperty('--lf-stack-index', index);
      const title = profile.focusIndustries[workflow.slug];
      card.innerHTML = '<article><div class="lf-industry-media"><img alt="" width="1440" height="576" decoding="async" loading="lazy"></div><div class="lf-industry-copy"><h3></h3><p></p><ul class="lf-industry-steps"></ul><a class="lf-industry-link"><span></span> <span aria-hidden="true">&rarr;</span></a></div></article>';
      card.querySelector('img').src = '/brand/' + workflow.image;
      copy(card.querySelector('h3'), title);
      copy(card.querySelector('p'), workflow.summary);
      const steps = card.querySelector('.lf-industry-steps');
      for (const step of workflow.steps) {
        const item = document.createElement('li');
        copy(item, step);
        steps.append(item);
      }
      const link = card.querySelector('a');
      link.href = '/industries/' + workflow.slug + '/';
      copy(link.firstElementChild, 'Explore ' + title);
      stack.append(card);
    }
  }

  function replaceAutomationCard() {
    for (const card of document.querySelectorAll('.ldv-hero-team:not(.lf-delivery-card)')) {
      if (card.querySelector('.ldv-hviz-t')?.textContent.trim() !== 'Your automation team') continue;
      const illustration = new Image(1080, 1080);
      illustration.alt = 'Automation delivery, end to end. Built around how you work. We build, launch, and support automations that fit the tools your business already uses.';
      illustration.src = '/brand/automation-delivery.webp';
      illustration.decoding = 'async';
      card.replaceChildren(illustration);
      card.classList.add('lf-delivery-card');
    }
  }

  function stabilizeServiceStats() {
    if (path !== '/services/') return;
    const stats = document.querySelector('.svc-hero-stats');
    if (!stats || stats.hasAttribute('data-lf-stats')) return;
    stats.innerHTML = '<div><dt>6</dt><dd>Service pillars</dd></div><div><dt>11</dt><dd>Agent capabilities</dd></div><div><dt>1</dt><dd>Connected operating system</dd></div>';
    stats.setAttribute('data-lf-stats', '');
    stats.hidden = false;
  }

  function removeRetiredContent() {
    for (const section of document.querySelectorAll(path === '/' ? '.section-work, .home-blog' : '.home-blog')) section.remove();
    for (const link of document.querySelectorAll('a[href], a[data-lf-retired-href]')) {
      const href = link.getAttribute('href') ?? link.dataset.lfRetiredHref;
      const section = href.match(/^\/industries\/([^/#?]+)\/?(?:[?#]|$)/);
      const retired = link.hasAttribute('data-lf-retired-href') || /^\/(?:blog|results)(?:[/?#]|$)/i.test(href) || /^(?:\/)?#(?:work|blog)$/.test(href) || section && !Object.hasOwn(profile.focusIndustries, section[1]);
      if (!retired) continue;
      const menu = link.closest('.nav-item, details, li');
      if (menu?.matches('.nav-item, li') || menu?.querySelector('summary')?.textContent.trim() === 'Results') menu.remove();
      else link.remove();
    }
  }

  function channels() {
    for (const anchor of document.querySelectorAll('a[href]')) {
      const href = anchor.getAttribute('href');
      if (href.startsWith('tel:') || href.startsWith('mailto:')) {
        const phone = href.startsWith('tel:');
        const value = phone ? profile.phone : profile.email;
        if (!value) { anchor.hidden = true; continue; }
        anchor.href = (phone ? 'tel:' + value.replace(/[^+\d]/g, '') : 'mailto:' + value);
        if (!anchor.hasAttribute('data-lf-contact')) {
          const label = [...anchor.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
          if (label && /^(?:\+?[\d ().-]{7,24}|[^\s@]+@[^\s@]+)$/.test(label.textContent.trim())) label.textContent = value;
          anchor.setAttribute('data-lf-contact', '');
        }
        continue;
      }
      if (/^https?:\/\//i.test(href)) {
        const url = new URL(href);
        const platform = /(^|\.)linkedin\.com$/i.test(url.hostname) ? 'linkedin' : /(^|\.)instagram\.com$/i.test(url.hostname) ? 'instagram' : '';
        if (platform && path === '/contact/' && anchor.closest('.site-footer')) {
          anchor.hidden = true;
        } else if (platform && url.pathname.includes('automators')) {
          if (profile.socials[platform]) anchor.href = profile.socials[platform];
          else anchor.hidden = true;
        } else if (/theautomators\.ai$/i.test(url.hostname) || /google\.[^/]+\/maps/.test(href) && !url.searchParams.get('query')?.startsWith('Dallas') || /g\.page\//.test(href)) {
          anchor.hidden = true;
        }
      }
    }
  }

  const discoveryRequest = path === '/contact/' && new URLSearchParams(location.search).get('intent') === 'discovery-call';

  // The captured CTA's React focus handler loads its old CAPTCHA. Netlify handles spam checks for these forms.
  window.addEventListener('focusin', event => {
    if (event.target instanceof HTMLElement && event.target.closest('.cta-form')) event.stopPropagation();
  }, true);

  function forms() {
    for (const form of document.querySelectorAll('.cta-form, .contact-form')) {
      if (form.querySelector('.lf-preview-note')) continue;
      const note = document.createElement('p');
      note.className = 'lf-preview-note';
      const button = form.querySelector('button[type=submit]');
      if (!button) continue;
      note.innerHTML = profile.inquiry
        ? 'We use these details to reply to your request. <a href="/privacy/">Privacy notice</a>.'
        : 'This preview does not send messages.';
      button.before(note);
      if (profile.inquiry === 'netlify') {
        const trap = document.createElement('p');
        trap.hidden = true;
        trap.innerHTML = '<label>Leave this field blank <input name="bot-field" autocomplete="off" tabindex="-1"></label>';
        form.append(trap);
      }
      if (discoveryRequest && form.matches('.contact-form')) {
        const topic = form.elements.namedItem('topic');
        if (topic instanceof HTMLSelectElement) topic.prepend(new Option('Discovery call', 'Discovery call', true, true));
      }
    }
  }

  function removeInheritedClaims() {
    const claims = /50,000|99\.9%|Hours eliminated|Businesses transformed|Combined Google reviews|30\+ (?:businesses|clients)|4\.9[\s/]*5|Headquartered in Calgary|788 12 Ave SW/i;
    for (const section of document.querySelectorAll('main > section, main .section')) {
      if (section.matches('.section-quotes,.section-locations') || section.querySelector('.home-crew')) {
        if (path === '/' || section.matches('.section-quotes')) section.hidden = true;
      }
    }
    for (const group of document.querySelectorAll('dl:not(.hero-ready), .review-badge, .testimonial-wall')) {
      if (claims.test(group.textContent)) group.hidden = true;
    }
    for (const node of document.querySelectorAll('main p, main li, main .eyebrow-short, main .eyebrow-full')) {
      if (node.closest('.hero-ready') || !claims.test(node.textContent)) continue;
      node.hidden = true;
    }
    copy(document.querySelector('.footer-blurb'), 'LeanForceAI designs human-centered AI and business automation workflows.');
    for (const item of document.querySelectorAll('.site-footer li')) {
      if (item.textContent.trim() !== 'Calgary, Alberta, Canada') continue;
      copy(item, 'Dallas, Texas');
    }
    const locations = document.querySelector('.footer-marquee');
    if (locations) locations.hidden = true;

    for (const node of document.querySelectorAll('.sig-text')) {
      if (/Calgary|Automators/i.test(node.textContent)) copy(node, 'The LeanForceAI team');
    }
  }

  function renameBrand() {
    const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: node => node.parentElement.closest('script,style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    while (nodes.nextNode()) {
      const node = nodes.currentNode;
      const updated = node.data.replace(/\bThe Automators(?: Inc\.)?\b/gi, 'LeanForceAI')
        .replace(/\+1 \(866\) 335-9561/g, () => profile.phone)
        .replace(/info@theautomators\.ai/gi, () => profile.email)
        .replace(/Calgary, Alberta, Canada|Calgary, AB|Calgary, Alberta|Calgary HQ/g, 'Dallas, Texas')
        .replace(/Calgary-based/gi, 'Dallas-based')
        .replace(/(headquartered in|based in|ship from|weeks from) Calgary\b/gi, '$1 Dallas');
      if (updated !== node.data) node.data = updated;
    }
    for (const node of document.querySelectorAll('[aria-label], [alt], [title], [tooldescription]')) {
      for (const attribute of ['aria-label','alt','title','tooldescription']) {
        const value = node.getAttribute(attribute);
        if (value && /The Automators/i.test(value)) node.setAttribute(attribute, value.replace(/The Automators(?: Inc\.)?/gi,'LeanForceAI'));
      }
    }
  }

  function refreshMetadata() {
    if (!profile.schema || document.head.querySelector('[data-lf-schema]')) return;
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = profile.canonical;
    const sharing = {
      'og:title': profile.title,
      'og:site_name': 'LeanForceAI',
      'og:description': profile.siteDescription,
      'og:url': profile.canonical,
      'og:image': 'https://leanforceai.com/brand/toronto-cn-tower-hero.webp',
    };
    for (const [name, value] of Object.entries(sharing)) {
      const meta = document.head.querySelector('meta[property="' + name + '"]') ?? document.createElement('meta');
      meta.setAttribute('property', name);
      meta.content = value;
      if (!meta.parentNode) document.head.append(meta);
    }
    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.dataset.lfSchema = '';
    schema.textContent = JSON.stringify(profile.schema);
    document.head.append(schema);
  }

  function refresh() {
    refreshMetadata();
    if (document.title !== profile.title) document.title = profile.title;
    for (const schema of document.querySelectorAll('script[type="application/ld+json"]:not([data-lf-schema])')) schema.remove();
    removeRetiredContent();
    stabilizeServiceStats();
    removeInheritedClaims();
    renameBrand();
    home();
    industryStack();
    replaceAutomationCard();
    brandLogos();
    channels();
    forms();
  }

  let queued = false;
  function queueRefresh() {
    if (queued || document.readyState !== 'complete') return;
    queued = true;
    requestAnimationFrame(() => { queued = false; refresh(); });
  }
  function startAfterHydration() {
    const started = performance.now();
    const hasReactOwner = selector => {
      const node = document.querySelector(selector);
      return node && Object.keys(node).some(key => key.startsWith('__reactFiber$'));
    };
    function check() {
      const elapsed = performance.now() - started;
      const hydrated = hasReactOwner('main h1') && hasReactOwner('.site-footer .brand');
      if (!profile.staticPage && elapsed < 2500 && (!hydrated || elapsed < 450)) {
        requestAnimationFrame(check);
        return;
      }
      refresh();
      new MutationObserver(queueRefresh).observe(document.body, { childList: true, subtree: true });
    }
    requestAnimationFrame(check);
  }
  if (document.readyState === 'complete') startAfterHydration();
  else window.addEventListener('load', startAfterHydration, {once:true});

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || link.target && link.target !== '_self') return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname && url.hash) return;
    event.preventDefault();
    event.stopPropagation();
    location.assign(url.href);
  }, true);

  window.addEventListener('submit', async event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches('.cta-form, .contact-form')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!form.reportValidity()) return;
    const notice = form.querySelector('[data-preview-status]') ?? document.createElement('p');
    notice.dataset.previewStatus = '';
    notice.setAttribute('role', 'status');
    if (!notice.parentNode) form.append(notice);
    if (!profile.inquiry) {
      copy(notice, 'To send an inquiry, email ' + profile.email + '.');
      return;
    }
    const button = form.querySelector('button[type=submit]');
    if (button?.disabled) return;
    if (button) button.disabled = true;
    try {
      const fields = Object.fromEntries(new FormData(form));
      const data = new URLSearchParams();
      for (const field of ['name', 'email', 'company', 'phone', 'topic', 'message', 'bot-field']) {
        if (typeof fields[field] === 'string') data.set(field, fields[field].trim());
      }
      if (!data.get('name') || !data.get('message')) {
        copy(notice, 'Enter your name and a brief message.');
        return;
      }
      const netlify = profile.inquiry === 'netlify';
      if (netlify) data.set('form-name', 'leanforce-inquiry');
      const response = await fetch(netlify ? '/inquiry-form.html' : '/api/leanforce-inquiry', {
        method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: data, signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error('Inquiry failed');
      copy(notice, discoveryRequest ? 'Thanks. We received your discovery call request and will follow up to arrange a time.' : 'Thanks. We received your message.');
      form.reset();
    } catch {
      copy(notice, 'Your message could not be sent. Try again or contact ' + profile.email + '.');
    } finally {
      if (button) button.disabled = false;
    }
  }, true);
})();
