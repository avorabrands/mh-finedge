// Shared layout + reusable components. Every page is rendered to complete static
// HTML (full header/footer in each file) for SEO and to work on any static host.
const C = require('./config');
const crypto = require('crypto');
const fsx = require('fs');
const pathx = require('path');
// Content hash for cache-busting (?v=...), so returning visitors always get updated CSS/JS.
const ver = (f) => { try { return crypto.createHash('md5').update(fsx.readFileSync(pathx.join(__dirname, '..', 'public_html', f))).digest('hex').slice(0, 8); } catch (e) { return '1'; } };
const { icon } = require('./icons');
const { categories, pages: svcPages } = require('./content/services');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const waLink = (text = C.whatsappText) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`;
const telLink = (i = 0) => `tel:${C.phones[i].tel}`;
const BUILD_DATE = new Date().toISOString().slice(0, 10);

function canonicalFor(path) {
  if (path === 'index.html') return C.siteUrl + '/';
  if (path.endsWith('/index.html')) return C.siteUrl + '/' + path.replace(/index\.html$/, '');
  return C.siteUrl + '/' + path;
}

// ---------- JSON-LD ----------
const ORG_ID = () => C.siteUrl + '/#organization';
function orgSchema() {
  const address = { '@type': 'PostalAddress', addressLocality: C.city, addressRegion: C.region, addressCountry: 'IN' };
  if (C.streetAddress) address.streetAddress = C.streetAddress;
  if (C.postalCode) address.postalCode = C.postalCode;
  const sameAs = Object.values(C.social).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': ORG_ID(),
    name: C.name,
    slogan: C.tagline,
    description: 'Accounting, taxation, GST, TDS, business registration, MCA, payroll and import-export compliance support for individuals, startups and businesses in Bengaluru.',
    url: C.siteUrl + '/',
    logo: C.siteUrl + '/assets/images/brand/logo.png',
    image: C.siteUrl + '/assets/images/brand/og-image.png',
    email: C.email,
    telephone: C.phones[0].tel,
    address,
    areaServed: { '@type': 'City', name: 'Bengaluru' },
    founder: C.founders.map((f) => ({ '@type': 'Person', name: f.name })),
    contactPoint: C.phones.map((p) => ({ '@type': 'ContactPoint', telephone: p.tel, contactType: 'customer service', areaServed: 'IN', availableLanguage: ['en'] })),
    ...(sameAs.length ? { sameAs } : {}),
  };
}
function breadcrumbSchema(crumbs) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: canonicalFor(c.path) })) };
}
function faqSchema(faqs) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
}

// ---------- Head ----------
function head({ path, title, description, ogType = 'website', schema = [], noindex = false, rel }) {
  const canonical = canonicalFor(path);
  const ld = schema.filter(Boolean).map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en-IN" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#073D3C">
<meta name="format-detection" content="telephone=no">
<!-- Google Search Console: paste your verification meta tag on the next line -->
<!-- <meta name="google-site-verification" content="YOUR-CODE"> -->
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${esc(C.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${C.siteUrl}/assets/images/brand/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(C.name)} — ${esc(C.tagline)}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${C.siteUrl}/assets/images/brand/og-image.png">
<link rel="icon" href="${rel}assets/images/brand/favicon-64.png" sizes="64x64" type="image/png">
<link rel="icon" href="${rel}assets/images/brand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${rel}assets/images/brand/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700&family=Open+Sans:wght@400;600;700&display=swap">
<link rel="stylesheet" href="${rel}assets/css/style.css?v=${ver('assets/css/style.css')}">
<link rel="stylesheet" href="${rel}assets/css/responsive.css?v=${ver('assets/css/responsive.css')}">
${ld}
</head>`;
}

// ---------- Header ----------
function megaMenu(rel) {
  const cols = categories.map((c) => `
        <div class="mega-col">
          <h3>${icon(c.icon)}${esc(c.title)}</h3>
          <ul>${c.items.map((i) => `<li><a href="${rel}${i.href}">${esc(i.label)}</a></li>`).join('')}</ul>
        </div>`).join('');
  return `<div class="mega" id="mega-services">${cols}
        <div class="mega-feature">
          <b>Not sure what you need?</b>
          <p>Tell us about your situation and we will tell you which service fits, in plain language.</p>
          <a class="btn btn-primary btn-sm" href="${rel}contact.html#enquiry">Book a Consultation</a>
          <a class="link-arrow" style="color:#fff" href="${rel}services.html">All services ${icon('arrow')}</a>
        </div>
      </div>`;
}

function header({ rel, active }) {
  const nav = [
    ['home', 'index.html', 'Home'],
    ['about', 'about.html', 'About Us'],
    ['services', null, 'Services'],
    ['why', 'why-choose-us.html', 'Why Choose Us'],
    ['blog', 'blog/index.html', 'Resources'],
    ['contact', 'contact.html', 'Contact'],
  ];
  const items = nav.map(([k, href, label]) => {
    if (!href) return `<li class="has-dd"><button class="nav-dd-toggle${active === 'services' ? ' is-current' : ''}" aria-expanded="false" aria-controls="mega-services">${label} ${icon('chevron')}</button>${megaMenu(rel)}</li>`;
    return `<li><a href="${rel}${href}"${active === k ? ' aria-current="page"' : ''}>${label}</a></li>`;
  }).join('\n          ');

  const mItems = nav.map(([k, href, label]) => {
    if (!href) {
      return `<li><button class="m-sub-toggle" aria-expanded="false" aria-controls="m-services">${label} ${icon('chevron')}</button>
            <ul class="m-sub" id="m-services"><li><a href="${rel}services.html">All services overview</a></li>${categories.map((c) => `<li class="m-sub-label">${esc(c.title)}</li>${c.items.map((i) => `<li><a href="${rel}${i.href}">${esc(i.label)}</a></li>`).join('')}`).join('')}</ul></li>`;
    }
    return `<li><a href="${rel}${href}"${active === k ? ' aria-current="page"' : ''}>${label}</a></li>`;
  }).join('\n          ');

  return `<body class="has-mobile-bar">
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${rel}index.html" aria-label="${esc(C.name)}, home"><span class="brand-lockup"><img class="brand-mark" src="${rel}assets/images/brand/mark.webp" width="394" height="160" alt=""><span class="brand-text"><span class="brand-name"><span class="bn-fin">Fin</span><span class="bn-edge">Edge</span></span><span class="brand-sub">Consulting</span></span></span></a>
    <nav class="primary-nav" aria-label="Primary">
      <ul>
          ${items}
      </ul>
    </nav>
    <div class="header-actions">
      <a class="btn btn-primary header-cta" href="${rel}contact.html#enquiry">Book a Consultation</a>
      <button class="nav-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">${icon('menu')}</button>
    </div>
  </div>
</header>
<div class="mobile-nav" id="mobile-nav" aria-hidden="true">
  <div class="mobile-nav__overlay" data-close-nav></div>
  <div class="mobile-nav__panel" role="dialog" aria-modal="true" aria-label="Site menu">
    <div class="mobile-nav__head">
      <span class="brand-lockup" role="img" aria-label="${esc(C.name)}"><img class="brand-mark" src="${rel}assets/images/brand/mark.webp" width="394" height="160" alt=""><span class="brand-text"><span class="brand-name"><span class="bn-fin">Fin</span><span class="bn-edge">Edge</span></span><span class="brand-sub">Consulting</span></span></span>
      <button class="nav-toggle mobile-nav__close" data-close-nav aria-label="Close menu">${icon('close')}</button>
    </div>
    <nav class="mobile-nav__body" aria-label="Mobile">
      <ul>
          ${mItems}
      </ul>
    </nav>
    <div class="mobile-nav__foot">
      <a class="btn btn-primary btn-block" href="${rel}contact.html#enquiry">Book a Consultation</a>
      ${active === 'home' ? '' : `<a class="btn btn-outline btn-block" href="${telLink(0)}">${icon('phone')} Call ${C.phones[0].display}</a>`}
      <a class="btn btn-whatsapp btn-block" href="${waLink()}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp us</a>
    </div>
  </div>
</div>`;
}

// ---------- Footer ----------
function footer({ rel, active }) {
  const social = Object.entries(C.social).filter(([, v]) => v);
  return `
<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <img class="logo-img footer-logo" src="${rel}assets/images/brand/wordmark-light.webp" width="640" height="136" alt="${esc(C.name)}">
      <p class="footer-tagline">${esc(C.tagline)}</p>
      <p>${esc(C.positioning)} Accounting, taxation and business-compliance support from ${C.city}.</p>
      ${social.length ? `<div class="footer-social">${social.map(([k, v]) => `<a href="${esc(v)}" target="_blank" rel="noopener" aria-label="${k}">${icon(k === 'linkedin' ? 'linkedin' : 'globe')}</a>`).join('')}</div>` : ''}
    </div>
    <div>
      <h2>Company</h2>
      <ul>
        <li><a href="${rel}about.html">About Us</a></li>
        <li><a href="${rel}why-choose-us.html">Why Choose Us</a></li>
        <li><a href="${rel}services.html">All Services</a></li>
        <li><a href="${rel}blog/index.html">Knowledge Centre</a></li>
        <li><a href="${rel}contact.html">Contact</a></li>
      </ul>
    </div>
    <div>
      <h2>Services</h2>
      <ul>
        ${Object.values(svcPages).map((p) => `<li><a href="${rel}services/${p.file}">${esc(p.navLabel)}</a></li>`).join('\n        ')}
      </ul>
    </div>
    <div>
      <h2>Get in touch</h2>
      <ul class="footer-contact">
        <li>${icon('phone')}<span><a href="${telLink(0)}">${C.phones[0].display}</a><br><a href="${telLink(1)}">${C.phones[1].display}</a></span></li>
        <li>${icon('whatsapp')}<a href="${waLink()}" target="_blank" rel="noopener">Chat on WhatsApp</a></li>
        <li>${icon('mail')}<a href="mailto:${C.email}">${C.email}</a></li>
        <li>${icon('pin')}<span>${C.streetAddress ? esc(C.streetAddress) + ', ' : ''}${C.city}, ${C.region}, ${C.country}</span></li>
      </ul>
      <a class="btn btn-primary btn-sm mt-3" href="${rel}contact.html#enquiry">Book a Consultation</a>
    </div>
  </div>
  <div class="footer-bottom">
    <div class="container">
      <p>© <span data-year>${new Date().getFullYear()}</span> ${esc(C.name)}. All rights reserved.</p>
      <nav class="footer-legal" aria-label="Legal">
        <a href="${rel}privacy-policy.html">Privacy Policy</a>
        <a href="${rel}terms.html">Terms of Use</a>
        <a href="${rel}sitemap.xml">Sitemap</a>
      </nav>
      <p class="footer-disclaimer">${esc(C.name)} provides accounting, tax-filing, registration and compliance support. It is not a firm of practising Chartered Accountants and does not undertake statutory audits, tax audits or other work reserved by law for licensed practitioners. Information on this website is general and is not a substitute for advice on your specific situation.</p>
      <p class="footer-credit">Designed and developed by <a href="https://avorabrands.in" target="_blank" rel="noopener">avorabrands</a></p>
    </div>
  </div>
</footer>
<div class="float-actions">
  <button class="fab fab-top" type="button" aria-label="Back to top">${icon('up')}</button>
  <a class="fab fab-call" href="${telLink(0)}" aria-label="Call us on ${C.phones[0].display}">${icon('phone')}</a>
  <a class="fab fab-wa" href="${waLink()}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">${icon('whatsapp')}</a>
</div>
<nav class="mobile-bar" aria-label="Quick actions">
  <a href="${telLink(0)}">${icon('phone')} Call now</a>
  <a href="${rel}contact.html#enquiry">${icon('calendar')} Book consultation</a>
</nav>
<script src="${rel}assets/js/main.js?v=${ver('assets/js/main.js')}" defer></script>
<script src="${rel}assets/js/forms.js?v=${ver('assets/js/forms.js')}" defer></script>
</body>
</html>
`;
}

// ---------- Components ----------
function breadcrumbs(crumbs, rel) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${crumbs.map((c, i) => i === crumbs.length - 1
    ? `<li><span aria-current="page">${esc(c.name)}</span></li>`
    : `<li><a href="${rel}${c.path}">${esc(c.name)}</a></li>`).join('')}</ol></nav>`;
}

function faqBlock(faqs, idPrefix = 'faq') {
  return `<div class="faq">${faqs.map(([q, a], i) => `
    <div class="faq-item">
      <h3 class="mt-0 mb-0" style="font-size:inherit"><button class="faq-q" type="button" aria-expanded="false" aria-controls="${idPrefix}-${i}" id="${idPrefix}-q-${i}">${esc(q)}<span class="pm" aria-hidden="true"></span></button></h3>
      <div class="faq-a" id="${idPrefix}-${i}" role="region" aria-labelledby="${idPrefix}-q-${i}"><div><p>${esc(a)}</p></div></div>
    </div>`).join('')}
  </div>`;
}

function serviceOptions(selected = '') {
  const groups = categories.map((c) => `<optgroup label="${esc(c.title)}">${c.items.map((i) => `<option${i.label === selected ? ' selected' : ''}>${esc(i.label)}</option>`).join('')}</optgroup>`).join('');
  return `<option value=""${selected ? '' : ' selected'} disabled>Select a service</option>${groups}<option${selected === 'Other / Not sure' ? ' selected' : ''}>Other / Not sure</option>`;
}

function enquiryForm({ rel, id = 'enquiry-form', service = '', source = '', heading = 'Send us an enquiry', sub = 'Share a few details and we will get back to you to understand your requirement.', headingTag = 'h2' }) {
  const fallback = `please call <a href="${telLink(0)}">${C.phones[0].display}</a> or <a href="${waLink()}" target="_blank" rel="noopener">message us on WhatsApp</a>.`;
  const f = (name) => `${id}-${name}`;
  return `<div class="form-card">
  <${headingTag}>${esc(heading)}</${headingTag}>
  <p class="muted">${esc(sub)}</p>
  <form class="form mt-2" id="${id}" action="${rel}send-enquiry.php" method="post" novalidate data-enquiry-form data-fallback="${esc(fallback)}">
    <div class="form-row">
      <div class="field"><label for="${f('name')}">Full Name <span class="req" aria-hidden="true">*</span></label>
        <input class="input" id="${f('name')}" name="name" type="text" autocomplete="name" required maxlength="80" aria-describedby="${f('name')}-error"><span class="field-error" id="${f('name')}-error"></span></div>
      <div class="field"><label for="${f('phone')}">Phone Number <span class="req" aria-hidden="true">*</span></label>
        <input class="input" id="${f('phone')}" name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="20" placeholder="10-digit mobile number" aria-describedby="${f('phone')}-error"><span class="field-error" id="${f('phone')}-error"></span></div>
    </div>
    <div class="form-row">
      <div class="field"><label for="${f('email')}">Email Address <span class="req" aria-hidden="true">*</span></label>
        <input class="input" id="${f('email')}" name="email" type="email" autocomplete="email" required maxlength="120" aria-describedby="${f('email')}-error"><span class="field-error" id="${f('email')}-error"></span></div>
      <div class="field"><label for="${f('business')}">Business Name <span class="opt">(optional)</span></label>
        <input class="input" id="${f('business')}" name="business" type="text" autocomplete="organization" maxlength="120" aria-describedby="${f('business')}-error"><span class="field-error" id="${f('business')}-error"></span></div>
    </div>
    <div class="field"><label for="${f('service')}">Service Required <span class="req" aria-hidden="true">*</span></label>
      <select class="select" id="${f('service')}" name="service" required aria-describedby="${f('service')}-error">${serviceOptions(service)}</select><span class="field-error" id="${f('service')}-error"></span></div>
    <div class="field"><label for="${f('message')}">Message <span class="req" aria-hidden="true">*</span></label>
      <textarea class="textarea" id="${f('message')}" name="message" required maxlength="2000" placeholder="Briefly describe what you need help with" aria-describedby="${f('message')}-error"></textarea><span class="field-error" id="${f('message')}-error"></span></div>
    <div class="hp-field" aria-hidden="true"><label for="${f('website')}">Website</label><input id="${f('website')}" name="website" type="text" tabindex="-1" autocomplete="off"></div>
    <input type="hidden" name="started" value="">
    <input type="hidden" name="source" value="${esc(source)}">
    <div>
      <label class="consent"><input type="checkbox" id="${f('consent')}" name="consent" value="yes" required aria-describedby="${f('consent')}-error"> <span>I agree that ${esc(C.name)} may contact me about this enquiry, as described in the <a href="${rel}privacy-policy.html">Privacy Policy</a>.</span></label>
      <span class="field-error" id="${f('consent')}-error"></span>
    </div>
    <div class="form-status" tabindex="-1" aria-live="polite"></div>
    <button class="btn btn-dark btn-block" type="submit">Send Enquiry ${icon('arrow', 'icon-arrow')}</button>
    <p class="form-note">We use your details only to respond to your enquiry. Prefer to talk? Call <a href="${telLink(0)}">${C.phones[0].display}</a>.</p>
  </form>
</div>`;
}

function ctaBand({ rel, title = 'Tell us what you need', text = 'A single registration, this year\'s return, or someone to look after all your filings. We will explain the process, the documents and the timeline before you decide.' }) {
  return `<section class="section tight" aria-labelledby="cta-title">
  <div class="container">
    <div class="cta-band on-dark reveal">
      <h2 id="cta-title">${esc(title)}</h2>
      <p>${esc(text)}</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="${rel}contact.html#enquiry">Book a Consultation ${icon('arrow', 'icon-arrow')}</a>
        <a class="btn btn-ghost-light" href="${waLink()}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp us</a>
      </div>
      <div class="cta-contacts">
        <a href="${telLink(0)}">${icon('phone')} ${C.phones[0].display}</a>
        <a href="${telLink(1)}">${icon('phone')} ${C.phones[1].display}</a>
        <a href="mailto:${C.email}">${icon('mail')} ${C.email}</a>
      </div>
    </div>
  </div>
</section>`;
}

function render(opts) {
  const depth = opts.path.split('/').length - 1;
  const rel = '../'.repeat(depth);
  const body = typeof opts.body === 'function' ? opts.body(rel) : opts.body;
  return head({ ...opts, rel }) + '\n' + header({ rel, active: opts.active }) + `\n<main id="main" tabindex="-1">\n${body}\n</main>` + footer({ rel, active: opts.active });
}

module.exports = { render, esc, icon, C, waLink, telLink, breadcrumbs, breadcrumbSchema, faqSchema, orgSchema, ORG_ID, faqBlock, enquiryForm, ctaBand, canonicalFor, BUILD_DATE };
