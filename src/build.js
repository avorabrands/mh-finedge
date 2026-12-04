#!/usr/bin/env node
// Static site generator for MH FinEdge Consulting.
// Usage:  node src/build.js            (uses siteUrl from src/config.js)
//         SITE_URL=https://www.yourdomain.com node src/build.js
const fs = require('fs');
const path = require('path');
const L = require('./layout');
const { render, esc, icon, C, waLink, telLink, breadcrumbs, breadcrumbSchema, faqSchema, orgSchema, ORG_ID, faqBlock, enquiryForm, ctaBand, canonicalFor, BUILD_DATE } = L;
const { categories, pages: svc } = require('./content/services');
const blog = require('./content/blog');

const OUT = path.join(__dirname, '..', 'public_html');
const written = [];
function write(rel, html, { sitemap = true, priority = '0.7' } = {}) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  if (sitemap) written.push({ rel, priority });
}
const crumbsHome = { name: 'Home', path: 'index.html' };
function readingTime(html) { const words = html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length; return Math.max(1, Math.round(words / 200)); }
const catLabel = (id) => blog.categories.find((c) => c.id === id).label;
const catIcon = { 'income-tax': 'calc', gst: 'percent', 'business-registration': 'building', 'startup-compliance': 'rocket', accounting: 'ledger', payroll: 'people', 'import-export': 'globe' };
/* Stock photos (Pexels licence: free for commercial use). Files in assets/images/photos/ */
const PHOTOS = {
  'accounting-tax': 'Accountant working through papers with a calculator',
  'gst-receipts': 'Bills and receipts laid out on a desk',
  'registration-signing': 'Person signing a registration document',
  'mca-documents': 'Financial statements being checked with a calculator',
  'payroll-team': 'Colleagues reviewing files in an office',
  'import-export-port': 'Stacked shipping containers at a cargo port',
  'team-discussion': 'Small team discussing plans in an office',
  bengaluru: 'Office building in Bengaluru at sunset',
};
const catPhoto = { 'accounting-income-tax': 'accounting-tax', 'gst-tds': 'gst-receipts', 'business-registrations': 'registration-signing', 'mca-digital': 'mca-documents', 'labour-payroll': 'payroll-team', 'import-export': 'import-export-port' };
const blogPhoto = { 'income-tax': 'accounting-tax', gst: 'gst-receipts', 'business-registration': 'registration-signing', 'startup-compliance': 'team-discussion', accounting: 'mca-documents', payroll: 'payroll-team', 'import-export': 'import-export-port' };
const photo = (rel, name, { cls = '', sizes = '(min-width: 1100px) 400px, (min-width: 700px) 50vw, 100vw', eager = false } = {}) =>
  `<img class="${cls}" src="${rel}assets/images/photos/${name}-800.webp" srcset="${rel}assets/images/photos/${name}-800.webp 800w, ${rel}assets/images/photos/${name}.webp 1600w" sizes="${sizes}" width="800" height="534" alt="${esc(PHOTOS[name])}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });


/* ============================== HOME ============================== */
const homeFaqs = [
  ['What do you help with?', 'Bookkeeping, income tax returns, GST registration and returns, TDS, business registrations (company, LLP, partnership, HUF, Udyam, Shops and Establishments, FSSAI), MCA annual filings and DSC, PF, ESI and professional tax, and import-export registrations (IEC, AD code, ICEGATE).'],
  ['Do you work with individuals, or only with businesses?', 'Both. A good part of our work is income tax returns for salaried people, freelancers and professionals. We also handle the regular compliance of proprietors, startups, firms, LLPs and companies.'],
  ['I am not in Bengaluru. Can you still help?', `Our office is in ${C.city}. Most of the work is document-based, so we can usually handle it over phone, email and WhatsApp. Call us and we will tell you whether we can take it on.`],
  ['How much do you charge?', 'It depends on what needs to be done and how often. We will ask a few questions, then give you the scope and the fee in writing before we start.'],
  ['Are you a CA firm? Do you do audits?', `No. Our team is made up of ${C.teamCredential}. We do not do statutory audits, tax audits or other work that only practising Chartered Accountants, Company Secretaries or Cost Accountants are allowed to do. If a filing needs a practising professional's certificate, we will tell you at the start.`],
  ['How do I get started?', 'Call or WhatsApp us, or fill in the enquiry form. We will ask about your situation, send you a list of documents and explain how long it will take.'],
];

const segments = [
  ['Salaried employees and pensioners', 'income tax returns'],
  ['Freelancers, consultants and doctors', 'returns, GST and books'],
  ['Startups', 'incorporation and the first year of filings'],
  ['Traders and small manufacturers', 'GST, accounts, Udyam, TDS'],
  ['Partnership firms and LLPs', 'deeds, annual filings, returns'],
  ['Private limited companies', 'ROC, tax and payroll compliance'],
  ['Restaurants and food businesses', 'FSSAI registration and renewal'],
  ['Exporters and importers', 'IEC, AD code and ICEGATE'],
];

const whyPoints = [
  ['You deal with the founders', 'There is no handover to a junior you have never met. The people you speak to are the people doing the work.'],
  ['We explain things plainly', 'You will know what applies to you, why it matters and what we need from you, without jargon.'],
  ['Every client gets a calendar', 'We keep a list of your due dates and contact you before they arrive, not after.'],
  ['You see it before we file', 'Computations and summaries come to you for a look before anything goes to a government portal.'],
  ['We are clear about our limits', 'If something needs a practising CA, CS or CMA, we say so instead of stretching our scope.'],
  ['We would like to work with you for years', 'Most compliance repeats every month or every year. Continuity saves you time and mistakes.'],
];

function founderCard(f, rel, { long = false } = {}) {
  const photo = f.photo ? `<img src="${rel}${f.photo}" alt="${esc(f.name)}, ${esc(f.role)}, ${esc(C.name)}" width="300" height="300" loading="lazy">` : `<span aria-hidden="true">${f.initials}</span><small>Photo to be added</small>`;
  const qual = f.qualification ? `<p class="founder-qual">${esc(f.qualification)}</p>` : `<p><span class="placeholder" title="Placeholder: confirm before launch">Qualification: to be confirmed</span></p>`;
  return `<article class="founder">
  <div class="founder-photo">${photo}</div>
  <div>
    <h3>${esc(f.name)}</h3>
    <p class="role">${esc(f.role)}</p>
    ${qual}
    ${long ? (f.bio ? `<p class="founder-bio">${esc(f.bio)}</p>` : `<p class="placeholder-box">Placeholder: a short profile for ${esc(f.name)} goes here (background, the work they lead, and how clients can reach them). Include only verified qualifications.</p>`) : ''}
    ${f.linkedin ? `<p><a href="${esc(f.linkedin)}" target="_blank" rel="noopener">LinkedIn profile</a></p>` : ''}
  </div>
</article>`;
}

const shortCat = {
  'accounting-income-tax': 'Bookkeeping, financial statements and income tax returns for individuals and businesses.',
  'gst-tds': 'GST registration, monthly or quarterly returns, credit reconciliation, and TDS from TAN to quarterly statements.',
  'business-registrations': 'Company, LLP, partnership and HUF set-up, plus Udyam, Shops and Establishments and FSSAI.',
  'mca-digital': 'Annual ROC filings for companies and LLPs, event-based forms, director KYC and digital signatures.',
  'labour-payroll': 'PF and ESI registration and monthly returns, and Karnataka professional tax (PTEC and PTRC).',
  'import-export': 'IEC from DGFT, AD code registration at the port, and ICEGATE access for customs filings.',
};

write('index.html', render({
  path: 'index.html', active: 'home',
  title: 'Accounting, GST & Income Tax Consultant in Bangalore | MH FinEdge',
  description: 'Accounting, income tax, GST, TDS, company registration, MCA filings and payroll compliance for individuals, startups and businesses in Bengaluru.',
  schema: [orgSchema(), { '@context': 'https://schema.org', '@type': 'WebSite', name: C.name, url: C.siteUrl + '/', publisher: { '@id': ORG_ID() } }, faqSchema(homeFaqs)],
  body: (rel) => `
<section class="hero" aria-labelledby="hero-title">
  <div class="container hero-grid">
   <div class="hero-top">
    <div class="hero-copy">
      <p class="kicker">Accounting, tax and compliance in ${C.city}</p>
      <h1 id="hero-title">Clarity in Finance.<span class="line2">Confidence in Compliance.</span></h1>
      <p class="lead">We look after accounting, income tax, GST, registrations and the regular filings that come with running a business, for individuals and companies alike. You get a clear explanation of what is due and someone who keeps track of it.</p>
      <div class="btn-row">
        <a class="btn btn-primary hide-mobile" href="${rel}contact.html#enquiry">Book a Consultation</a>
        <a class="btn btn-outline" href="#services">Explore Our Services</a>
      </div>
    </div>
    <figure class="hero-figure"><img src="${rel}assets/images/photos/hero-accounting-700.webp" srcset="${rel}assets/images/photos/hero-accounting-700.webp 700w, ${rel}assets/images/photos/hero-accounting.webp 1400w" sizes="(min-width: 1024px) 560px, 100vw" width="700" height="525" alt="Working through accounts with a calculator, notebook and laptop" fetchpriority="high" decoding="async"></figure>
   </div>
    <nav class="hero-index" aria-label="Our services">
      <p class="hero-index__title">What we handle</p>
      <ol>
        ${categories.map((c) => `<li><a href="${rel}services.html#${c.id}"><span class="hi-icon" aria-hidden="true">${icon(c.icon)}</span><span class="hi-name">${esc(c.title)}</span><span class="hi-sub">${esc(c.items.map((i) => i.label.replace(/ \(.*\)/, '').replace(' for all applicable entity types', '')).slice(0, 4).join(', '))}</span></a></li>`).join('\n        ')}
      </ol>
    </nav>
  </div>
</section>

<section class="section white" aria-labelledby="intro-title">
  <div class="container two-col">
    <div>
      <h2 id="intro-title">A ${C.city} practice for individuals and growing businesses</h2>
      <figure class="side-photo">${photo(rel, 'bengaluru', { sizes: '(min-width: 1024px) 480px, 100vw' })}</figure>
    </div>
    <div>
      <p class="lead">${esc(C.name)} was set up by ${C.founders.map((f) => f.name).join(' and ')} to give people a dependable place to bring their accounts, taxes and registrations.</p>
      <p>Some clients come to us once a year for an income tax return. Others hand over the whole routine: books every month, GST and TDS returns, payroll contributions and the annual ROC filings. Either way, we start by understanding your situation, tell you plainly what applies, and agree the scope and fee before any work begins.</p>
      <p><a class="link-arrow" href="${rel}about.html">More about the firm ${icon('arrow')}</a></p>
    </div>
  </div>
</section>

<section class="section" id="services" aria-labelledby="services-title">
  <div class="container">
    <div class="title-row">
      <h2 id="services-title">Services</h2>
      <a class="link-arrow" href="${rel}services.html">Full list of services ${icon('arrow')}</a>
    </div>
    <div class="svc-cards">
      ${categories.map((c) => `<article class="svc-card">
        <a class="svc-card__photo" href="${rel}services.html#${c.id}" tabindex="-1" aria-hidden="true">${photo(rel, catPhoto[c.id])}</a>
        <h3><a href="${rel}services.html#${c.id}">${esc(c.title)}</a></h3>
        <p>${esc(shortCat[c.id])}</p>
        <ul class="svc-card__links">${c.items.map((it) => `<li><a href="${rel}${it.href}">${esc(it.label)}</a></li>`).join('')}</ul>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section white" aria-labelledby="process-title">
  <div class="container">
    <div class="title-row"><h2 id="process-title">How we work with a new client</h2></div>
    <ol class="plain-steps">
      <li><h3>We talk</h3><p>A short call, WhatsApp chat or meeting to understand what you need and what has already been filed.</p></li>
      <li><h3>You get a checklist</h3><p>We confirm the scope and fee in writing and send the list of documents we need.</p></li>
      <li><h3>We prepare and file</h3><p>The work is prepared, shown to you for a check, and then filed on the official portal.</p></li>
      <li><h3>We keep track</h3><p>You receive the acknowledgements, and recurring due dates go on your calendar with us.</p></li>
    </ol>
  </div>
</section>

<section class="section dark on-dark" aria-labelledby="why-title">
  <div class="container two-col">
    <div>
      <h2 id="why-title">Why clients stay with us</h2>
      <p style="color:#B9D0CC">Compliance is mostly repetitive work with fixed deadlines. What makes the difference is who is keeping an eye on it.</p>
      <a class="btn btn-primary mt-2" href="${rel}why-choose-us.html">How we work</a>
    </div>
    <dl class="why-list">
      ${whyPoints.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('\n      ')}
    </dl>
  </div>
</section>

<section class="section" aria-labelledby="founders-title">
  <div class="container">
    <div class="title-row">
      <h2 id="founders-title">The founders</h2>
      <a class="link-arrow" href="${rel}about.html#founders">About the team ${icon('arrow')}</a>
    </div>
    <div class="grid grid-2">
      ${C.founders.map((f) => founderCard(f, rel)).join('\n      ')}
    </div>
  </div>
</section>

<section class="section white" aria-labelledby="segments-title">
  <div class="container two-col">
    <div>
      <h2 id="segments-title">Who we work with</h2>
      <p class="muted">From a first income tax return to a company with a growing team, the work changes but the approach stays the same.</p>
    </div>
    <ul class="who-list">
      ${segments.map(([t, d]) => `<li><strong>${t}</strong><span>${d}</span></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="section" aria-labelledby="faq-title">
  <div class="container two-col">
    <h2 id="faq-title">Common questions</h2>
    ${faqBlock(homeFaqs, 'hfaq')}
  </div>
</section>

${ctaBand({ rel })}`,
}), { priority: '1.0' });

/* ============================== ABOUT ============================== */
const values = [
  ['Honesty', 'We will tell you when you do not need a service, and when something is outside what we are allowed to do.'],
  ['Openness about cost', 'Scope, fees, documents and timelines are agreed before we start.'],
  ['Care with numbers', 'Figures are reconciled and checked with you before anything is filed.'],
  ['Working ahead of deadlines', 'We plan to the compliance calendar rather than the last day.'],
  ['Discretion', 'Your financial information is used only for your work and is not shared without reason.'],
  ['Continuity', 'We would rather look after your compliance for years than for a single filing.'],
];
write('about.html', render({
  path: 'about.html', active: 'about',
  title: 'About Us | MH FinEdge Consulting, Bengaluru',
  description: 'MH FinEdge Consulting is a Bengaluru consultancy founded by G Manikanta and T Harikrishna, offering accounting, tax and compliance support with clarity.',
  schema: [orgSchema(), breadcrumbSchema([crumbsHome, { name: 'About Us', path: 'about.html' }])],
  body: (rel) => `
<section class="page-hero">
  <div class="container">
    ${breadcrumbs([crumbsHome, { name: 'About Us', path: 'about.html' }], rel)}
    <h1>About ${esc(C.name)}</h1>
    <p class="lead">An accounting, tax and compliance consultancy in ${C.city}, set up by ${C.founders.map((f) => f.name).join(' and ')}.</p>
  </div>
</section>

<section class="section white">
  <div class="container two-col">
    <div>
      <h2>Who we are</h2>
      <figure class="side-photo">${photo(rel, 'bengaluru', { sizes: '(min-width: 1024px) 480px, 100vw' })}</figure>
    </div>
    <div>
      <p>${esc(C.name)} works with individuals, startups and small and mid-sized businesses on the financial paperwork that never really stops: books of account, tax returns, GST, TDS, registrations and annual filings.</p>
      <p>In India this work is spread across many portals and deadlines (income tax, GST, MCA, EPFO, ESIC, Karnataka professional tax, DGFT). For a business owner it is a distraction; for an individual it can be confusing. We bring it into one place and keep it moving.</p>
      <p>Our team is made up of ${esc(C.teamCredential)}. We stick to work we can do well and are entitled to do, and we are clear with clients when something needs a practising Chartered Accountant, Company Secretary or Cost Accountant.</p>
      <p class="muted">Our line, "${esc(C.tagline)}", is meant literally: once you hand a filing to us, keeping it on time is our job.</p>
    </div>
  </div>
</section>

<section class="section">
  <div class="container two-col">
    <h2>What we are working towards</h2>
    <div>
      <h3>Mission</h3>
      <p>To make accounting, tax and compliance straightforward for the people and businesses we work with, through clear advice, careful work and reliable follow-up.</p>
      <h3 class="mt-3">Vision</h3>
      <p>To be the firm that individuals and growing businesses in ${C.city} call first about their finances and compliance, and keep calling year after year.</p>
    </div>
  </div>
</section>

<section class="section white">
  <div class="container two-col">
    <h2>What we hold ourselves to</h2>
    <dl class="why-list light">
      ${values.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('\n      ')}
    </dl>
  </div>
</section>

<section class="section">
  <div class="container two-col">
    <div>
      <h2>How we work</h2>
      <p class="muted">The same five habits apply whether you need a single return or a full year of compliance.</p>
    </div>
    <ol class="timeline">
      <li><h3>Listen first</h3><p>We ask about your situation, history and plans before suggesting anything.</p></li>
      <li><h3>Explain clearly</h3><p>You hear in plain words what applies to you and why.</p></li>
      <li><h3>Agree in writing</h3><p>Scope, fee and timeline are confirmed before work starts.</p></li>
      <li><h3>Check with you</h3><p>Figures are reconciled and shown to you before filing.</p></li>
      <li><h3>Stay in touch</h3><p>We remind you about upcoming due dates well in advance.</p></li>
    </ol>
  </div>
</section>

<section class="section white" id="founders" aria-labelledby="founders-h">
  <div class="container">
    <div class="title-row"><h2 id="founders-h">Founders</h2></div>
    <div class="grid">${C.founders.map((f) => founderCard(f, rel, { long: true })).join('\n')}</div>
    <p class="scope-note mt-3">We show professional qualifications only once they are verified. ${esc(C.name)} is not a firm of practising Chartered Accountants and does not carry out statutory audits, tax audits or certifications reserved for licensed practitioners.</p>
  </div>
</section>
${ctaBand({ rel })}`,
}), { priority: '0.8' });

/* ============================== SERVICES OVERVIEW ============================== */
write('services.html', render({
  path: 'services.html', active: 'services',
  title: 'Accounting, GST, Tax & Compliance Services in Bangalore',
  description: 'Accounting & income tax, GST & TDS, business registrations, MCA filings & DSC, payroll and import-export services in Bangalore by MH FinEdge Consulting.',
  schema: [breadcrumbSchema([crumbsHome, { name: 'Services', path: 'services.html' }]),
    { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: Object.values(svc).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: canonicalFor('services/' + p.file), name: p.navLabel })) }],
  body: (rel) => `
<section class="page-hero">
  <div class="container">
    ${breadcrumbs([crumbsHome, { name: 'Services', path: 'services.html' }], rel)}
    <h1>Accounting, tax and compliance services in Bengaluru</h1>
    <p class="lead">Six areas of support for individuals, startups and businesses. Each category below explains who it is for and what we do. Follow the links for detailed service pages with documents, process and FAQs.</p>
  </div>
</section>
<div class="sticky-subnav" aria-label="Jump to service category">
  <div class="container"><nav class="jump-nav">${categories.map((c) => `<a href="#${c.id}">${esc(c.title)}</a>`).join('')}</nav></div>
</div>
<section class="section">
  <div class="container">
    ${categories.map((c, i) => `<article class="cat-block reveal" id="${c.id}" aria-labelledby="${c.id}-h">
      <div class="cat-head"><div><h2 id="${c.id}-h">${esc(c.title)}</h2><p>${esc(c.intro)}</p></div></div>
      <div class="cat-grid">
        <div><h3>Services</h3><ul class="svc-links">${c.items.map((it) => `<li><a href="${rel}${it.href}">${esc(it.label)}${icon('arrow')}</a></li>`).join('')}</ul></div>
        <div><h3>Benefits</h3><ul class="checklist">${c.benefits.map((b) => `<li>${icon('checkCircle')}<span>${esc(b)}</span></li>`).join('')}</ul></div>
        <div><h3>Who needs this</h3><p class="muted">${esc(c.who)}</p>
          <h3 class="mt-3">Documents & process</h3><p class="muted">Each service page lists the documents required and a step-by-step process.</p>
          <a class="btn btn-dark btn-sm mt-2" href="${rel}contact.html?service=${encodeURIComponent(c.items[0].label)}#enquiry">Enquire about ${esc(c.title)}</a></div>
      </div>
    </article>`).join('\n    ')}
  </div>
</section>
<section class="section white">
  <div class="container narrow">
    <div class="title-row"><h2>Common questions about our services</h2></div>
    ${faqBlock([
      ['Can you handle all my compliances together?', 'Yes. Many clients prefer a single partner for bookkeeping, GST, TDS, payroll and annual filings. We set up one compliance calendar covering everything that applies to you.'],
      ['Which service do I need?', 'If you are unsure, book a consultation. We will review your situation and recommend only what is required.'],
      ['Do you offer statutory or tax audits?', 'No. These must be conducted by practising Chartered Accountants. We prepare organised books and schedules that make your auditor\'s work easier.'],
      ['How do you charge?', 'Fees depend on the service, volume and frequency. We share the scope and fee for your approval before starting.'],
    ], 'sfaq')}
  </div>
</section>
${ctaBand({ rel })}`,
}), { priority: '0.9' });

/* ============================== SERVICE DETAIL PAGES ============================== */
for (const [key, p] of Object.entries(svc)) {
  const cat = categories.find((c) => c.id === p.category);
  const pPath = 'services/' + p.file;
  const crumbs = [crumbsHome, { name: 'Services', path: 'services.html' }, { name: p.navLabel, path: pPath }];
  const firstItem = cat.items.find((i) => i.href.startsWith('services/' + p.file)) || cat.items[0];
  write(pPath, render({
    path: pPath, active: 'services', title: p.title, description: p.description,
    schema: [
      { '@context': 'https://schema.org', '@type': 'Service', name: p.navLabel, serviceType: p.navLabel, description: p.description, url: canonicalFor(pPath), provider: { '@id': ORG_ID(), '@type': 'ProfessionalService', name: C.name }, areaServed: { '@type': 'City', name: 'Bengaluru' } },
      breadcrumbSchema(crumbs), faqSchema(p.faqs)],
    body: (rel) => `
<section class="page-hero service">
  <div class="container hero-split">
   <div>
    ${breadcrumbs(crumbs, rel)}
    <p class="kicker">${esc(cat.title)}</p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lede)}</p>
    <div class="btn-row">
      <a class="btn btn-primary" href="#enquire">Enquire now ${icon('arrow', 'icon-arrow')}</a>
      <a class="btn btn-outline" href="${waLink(`Hello MH FinEdge Consulting, I would like to enquire about ${p.navLabel}.`)}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a>
    </div>
   </div>
   <figure class="hero-photo">${photo(rel, catPhoto[p.category], { sizes: '(min-width: 1024px) 460px, 100vw', eager: true })}</figure>
  </div>
</section>
<section class="section">
  <div class="container svc-layout">
    <div class="svc-main">
      <section aria-labelledby="ov">
        <h2 id="ov">Overview</h2>
        <p>${esc(p.intro)}</p>
        ${p.sections ? `<nav class="jump-nav mt-3" aria-label="On this page">${p.sections.map((s) => `<a href="#${s.id}">${esc(s.t.replace(/ Registration.*| Compliance| —.*/,'').trim() || s.t)}</a>`).join('')}</nav>` : ''}
      </section>

      ${p.sections ? `<section aria-labelledby="svcs"><h2 id="svcs">Our services</h2>${p.sections.map((s) => `
        <article class="sub-service reveal" id="${s.id}" aria-labelledby="${s.id}-h">
          <header><h3 id="${s.id}-h">${esc(s.t)}</h3></header>
          <p>${esc(s.d)}</p>
          <ul class="checklist">${s.pts.map((x) => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
          <a class="link-arrow mt-2" href="#enquire" data-service="${esc((cat.items.find((it) => it.href.endsWith('#' + s.id)) || firstItem).label)}">Enquire about this ${icon('arrow')}</a>
        </article>`).join('')}</section>` : ''}

      ${p.included.length ? `<section aria-labelledby="inc"><h2 id="inc">What's included</h2>
        <div class="included">${p.included.map((x) => `<div class="item reveal"${x.id ? ` id="${x.id}"` : ''}>${icon('checkCircle')}<div><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p></div></div>`).join('')}</div></section>` : ''}

      <section aria-labelledby="bw">
        <div class="two-col-lists">
          <div class="box reveal"><h2 id="bw" class="mb-0" style="font-size:1.25rem">Benefits to you</h2><ul class="checklist gold mt-2">${p.benefits.map((b) => `<li>${icon('checkCircle')}<span>${esc(b)}</span></li>`).join('')}</ul></div>
          <div class="box reveal reveal-d1"><h2 class="mb-0" style="font-size:1.25rem">Who needs this?</h2><ul class="checklist mt-2">${p.whoNeeds.map((b) => `<li>${icon('check')}<span>${esc(b)}</span></li>`).join('')}</ul></div>
        </div>
      </section>

      <section aria-labelledby="docs">
        <h2 id="docs">Documents usually required</h2>
        <p class="muted">The exact list depends on your situation; we share a tailored checklist after the first conversation.</p>
        <ul class="checklist">${p.documents.map((d) => `<li>${icon('file')}<span>${esc(d)}</span></li>`).join('')}</ul>
      </section>

      <section aria-labelledby="proc">
        <h2 id="proc">How the process works</h2>
        <ol class="timeline">${p.process.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
      </section>

      <section aria-labelledby="faqs">
        <h2 id="faqs">Frequently asked questions</h2>
        ${faqBlock(p.faqs, key + '-faq')}
        <div class="scope-note mt-3">${icon('info')}<p class="mb-0">This page is general information, not advice for your specific case. Laws, forms, thresholds and due dates change, so we confirm the current position before acting on your matter.</p></div>
      </section>

      <section id="enquire" aria-label="Enquiry form">
        ${enquiryForm({ rel, id: 'svc-form', service: firstItem.label, source: p.navLabel, heading: `Enquire about ${p.navLabel}`, sub: 'Share a few details and we will get back to you with the next steps and a document checklist.' })}
      </section>
    </div>

    <aside class="svc-aside" aria-label="Related information">
      <div class="aside-card aside-dark on-dark">
        <h3>Talk to us directly</h3>
        <p style="color:#B9D0CC;font-size:.93rem">Speak to the founders about your requirement.</p>
        <div class="btn-row" style="flex-direction:column">
          <a class="btn btn-primary btn-block" href="${telLink(0)}">${icon('phone')} ${C.phones[0].display}</a>
          <a class="btn btn-ghost-light btn-block" href="${waLink(`Hello MH FinEdge Consulting, I would like to enquire about ${p.navLabel}.`)}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp us</a>
        </div>
        <p class="mt-2 mb-0" style="font-size:.88rem">Or call <a href="${telLink(1)}">${C.phones[1].display}</a> · <a href="mailto:${C.email}">Email us</a></p>
      </div>
      <div class="aside-card">
        <h3>${esc(cat.title)}</h3>
        <ul class="aside-links">${cat.items.map((i) => `<li><a href="${rel}${i.href}">${esc(i.label)}${icon('chevronR')}</a></li>`).join('')}</ul>
      </div>
      <div class="aside-card">
        <h3>Related services</h3>
        <ul class="aside-links">${p.related.map((r) => `<li><a href="${rel}services/${svc[r].file}">${esc(svc[r].navLabel)}${icon('chevronR')}</a></li>`).join('')}</ul>
      </div>
    </aside>
  </div>
</section>
${(() => { const rel2 = blog.articles.filter((a) => a.service === key); return rel2.length ? `<section class="section tight white"><div class="container"><div class="title-row"><h2>Related reading</h2></div><div class="post-grid">${rel2.map((a) => postCard(a, rel, 'h3')).join('')}</div></div></section>` : ''; })()}
${ctaBand({ rel })}`,
  }), { priority: '0.9' });
}

/* ============================== WHY CHOOSE US ============================== */
const whyLong = [
  ['Personal attention', 'A salaried professional with capital gains, a restaurant applying for FSSAI and a startup preparing its first ROC filing all need different things. We take the time to understand your case, and the founders stay involved in your work from start to finish. You can reach us in person, by phone, by email or on WhatsApp.'],
  ['Plain communication', 'Compliance comes with a lot of jargon. We tell you what applies to you, why it matters, what we need and by when, in ordinary language. Computations and summaries are shared with you before anything is filed, and questions get a prompt answer.'],
  ['A structured routine', 'Deadlines are the backbone of compliance work. Each client has a calendar of due dates, each type of filing has a checklist, and every acknowledgement is passed on to you so your records stay complete.'],
  ['Advice based on current rules', 'We work from the current law and the procedures on the official portals, and we check before we act on your matter. We will also tell you plainly when something needs a practising Chartered Accountant, Company Secretary or Cost Accountant.'],
  ['For individuals and businesses', 'We handle a single income tax return as carefully as a company\'s monthly compliance. Our clients include salaried people, professionals, startups, traders, firms, LLPs and private limited companies.'],
  ['Relationships that last', 'Most compliance repeats every month or every year. Working with the same people over time means fewer explanations, fewer mistakes and earlier reminders. As your business grows, with new registrations, staff or exports, we grow the support with it.'],
];
write('why-choose-us.html', render({
  path: 'why-choose-us.html', active: 'why',
  title: 'Why Choose MH FinEdge Consulting | Bengaluru Compliance Partner',
  description: 'Why clients choose MH FinEdge Consulting: personalised assistance, clear communication, structured compliance processes and long-term relationships.',
  schema: [breadcrumbSchema([crumbsHome, { name: 'Why Choose Us', path: 'why-choose-us.html' }])],
  body: (rel) => `
<section class="page-hero">
  <div class="container">
    ${breadcrumbs([crumbsHome, { name: 'Why Choose Us', path: 'why-choose-us.html' }], rel)}
    <h1>Why clients choose us</h1>
    <p class="lead">There are many places to file a return. These are the things we think make working with ${esc(C.name)} different.</p>
  </div>
</section>
<section class="section white">
  <div class="container">
    <div class="prose-list">
      ${whyLong.map(([t, d], i) => `<section class="prose-row" aria-labelledby="w${i}">
        <h2 id="w${i}"><span class="n">${i + 1}.</span> ${t}</h2>
        <p>${d}</p>
      </section>`).join('\n      ')}
    </div>
  </div>
</section>
<section class="section">
  <div class="container two-col">
    <h2>What you will not find on this site</h2>
    <p class="lead">Client counts, success rates or testimonials that we cannot back up. What we can tell you is how we work: an agreed scope, careful preparation, filing on time and honest communication.</p>
  </div>
</section>
${ctaBand({ rel, title: 'Talk to us about your requirement', text: 'Book a short consultation. We will listen, tell you what applies to you and explain the next steps. There is no obligation.' })}`,
}), { priority: '0.7' });

/* ============================== CONTACT ============================== */
write('contact.html', render({
  path: 'contact.html', active: 'contact',
  title: 'Contact MH FinEdge Consulting | Book a Consultation in Bangalore',
  description: `Contact MH FinEdge Consulting, Bengaluru. Call ${C.phones[0].display}, WhatsApp us, email us, or send an enquiry to book a consultation.`,
  schema: [orgSchema(), breadcrumbSchema([crumbsHome, { name: 'Contact', path: 'contact.html' }]), { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact ' + C.name, url: canonicalFor('contact.html'), about: { '@id': ORG_ID() } }],
  body: (rel) => `
<section class="page-hero">
  <div class="container">
    ${breadcrumbs([crumbsHome, { name: 'Contact', path: 'contact.html' }], rel)}
    <h1>Let's talk about what you need.</h1>
    <p class="lead">Call, WhatsApp or email us, or send an enquiry and we will get back to you. Tell us a little about your requirement and we will explain the next steps.</p>
  </div>
</section>
<section class="section">
  <div class="container grid contact-layout" style="gap:40px">
    <div>
      <div class="contact-cards">
        <div class="contact-card"><span class="icon-badge">${icon('phone')}</span><div class="lines"><b>Call us</b><a href="${telLink(0)}">${C.phones[0].display}</a><a href="${telLink(1)}">${C.phones[1].display}</a></div></div>
        <a class="contact-card" href="${waLink()}" target="_blank" rel="noopener"><span class="icon-badge" style="color:#1F7A4D">${icon('whatsapp')}</span><div><b>WhatsApp</b><span>Chat with us on ${C.phones[0].display}</span></div></a>
        <a class="contact-card" href="mailto:${C.email}"><span class="icon-badge">${icon('mail')}</span><div><b>Email</b><span style="word-break:break-all">${C.email}</span></div></a>
        <div class="contact-card"><span class="icon-badge">${icon('pin')}</span><div><b>Location</b><span>${C.streetAddress ? esc(C.streetAddress) + ', ' : ''}${C.city}, ${C.region}, ${C.country}</span></div></div>
      </div>
      <div class="aside-card mt-3">
        <h2 style="font-size:1.3rem">Prefer a quick call?</h2>
        <p class="muted">For a faster response, call or WhatsApp us. You can also reach our second line at <a href="${telLink(1)}">${C.phones[1].display}</a>.</p>
        <div class="btn-row"><a class="btn btn-dark" href="${telLink(0)}">${icon('phone')} Call now</a><a class="btn btn-whatsapp" href="${waLink()}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a></div>
      </div>
      <div class="map-placeholder mt-3" role="img" aria-label="Map placeholder: office location in Bengaluru to be added">
        <div>
          <div class="pin">${icon('pin')}</div>
          <b style="color:var(--teal-900)">${C.city}, ${C.region}</b>
          <p class="muted mb-0" style="font-size:.88rem;max-width:36ch;margin-inline:auto">Office map will appear here once the address is confirmed.</p>
          <span class="placeholder mt-2">${icon('info')} Google Maps embed placeholder</span>
        </div>
        <!-- To add the map: replace this .map-placeholder div with your Google Maps embed iframe
             (Google Maps → Share → Embed a map), e.g.
             <iframe src="https://www.google.com/maps/embed?pb=..." width="100%" height="320" style="border:0;border-radius:16px" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="MH FinEdge Consulting location"></iframe> -->
      </div>
    </div>
    <div id="enquiry">
      ${enquiryForm({ rel, id: 'contact-form', source: 'Contact page', heading: 'Book a consultation', sub: 'Fill in the form and we will contact you to understand your requirement. Fields marked * are required.', headingTag: 'h2' })}
    </div>
  </div>
</section>
<script>
// Pre-select a service passed as ?service=… (e.g. from the services page)
(function(){try{var s=new URLSearchParams(location.search).get('service');if(!s)return;var sel=document.getElementById('contact-form-service');for(var i=0;i<sel.options.length;i++){if(sel.options[i].text===s){sel.selectedIndex=i;break;}}}catch(e){}})();
</script>`,
}), { priority: '0.9' });

/* ============================== BLOG ============================== */
function postCard(a, rel, h = 'h2') {
  return `<article class="post-card" data-category="${a.category}" data-search="${esc((a.title + ' ' + a.description + ' ' + catLabel(a.category)).toLowerCase())}">
  <a class="post-photo" href="${rel}blog/${a.slug}.html" tabindex="-1" aria-hidden="true">${photo(rel, blogPhoto[a.category])}</a>
  <div class="post-body">
    <div class="post-meta"><span class="post-cat">${esc(catLabel(a.category))}</span><span>${readingTime(a.body)} min read</span></div>
    <${h}><a href="${rel}blog/${a.slug}.html">${esc(a.title)}</a></${h}>
    <p>${esc(a.description)}</p>
    <a class="link-arrow" href="${rel}blog/${a.slug}.html" aria-label="Read: ${esc(a.title)}">Read article ${icon('arrow')}</a>
  </div>
</article>`;
}

write('blog/index.html', render({
  path: 'blog/index.html', active: 'blog',
  title: 'Tax, GST & Compliance Guides | MH FinEdge Knowledge Centre',
  description: 'Practical guides on income tax, GST, business registration, startup compliance, accounting, payroll and import-export from MH FinEdge Consulting, Bengaluru.',
  schema: [breadcrumbSchema([crumbsHome, { name: 'Resources', path: 'blog/index.html' }]), { '@context': 'https://schema.org', '@type': 'Blog', name: C.name + ' Knowledge Centre', url: canonicalFor('blog/index.html'), publisher: { '@id': ORG_ID() } }],
  body: (rel) => `
<section class="page-hero">
  <div class="container">
    ${breadcrumbs([crumbsHome, { name: 'Resources', path: 'blog/index.html' }], rel)}
    <h1>Practical guides on tax and compliance</h1>
    <p class="lead">Clear, plain-language explainers for individuals and businesses. Rules change, so each guide focuses on concepts and points you to official sources for current figures.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="blog-toolbar">
      <form class="search-box" role="search" action="" onsubmit="return false">
        <label class="sr-only" for="blog-search">Search articles</label>
        ${icon('search')}<input class="input" id="blog-search" type="search" placeholder="Search articles…" autocomplete="off">
      </form>
      <div class="filter-chips" role="group" aria-label="Filter by category">
        <button type="button" data-filter="all" aria-pressed="true">All</button>
        ${blog.categories.map((c) => `<button type="button" data-filter="${c.id}" aria-pressed="false">${esc(c.label)}</button>`).join('\n        ')}
      </div>
    </div>
    <p class="muted" aria-live="polite" style="font-size:.88rem" data-result-count>${blog.articles.length} articles</p>
    <div class="post-grid" data-post-list>
      ${blog.articles.map((a) => postCard(a, rel)).join('\n      ')}
    </div>
    <div class="empty-state" role="status"><p><strong>No articles match your search.</strong></p><button class="btn btn-outline btn-sm" type="button" data-reset-filters>Clear filters</button></div>
  </div>
</section>
${ctaBand({ rel, title: 'Have a question about your situation?', text: 'Articles cover the basics. For advice on your specific case, speak to us directly.' })}`,
}), { priority: '0.7' });

for (const a of blog.articles) {
  const p = 'blog/' + a.slug + '.html';
  const crumbs = [crumbsHome, { name: 'Resources', path: 'blog/index.html' }, { name: a.title, path: p }];
  const toc = [...a.body.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)].map((m) => ({ id: m[1], t: m[2] }));
  const related = blog.articles.filter((x) => x.slug !== a.slug).sort((x, y) => (y.category === a.category) - (x.category === a.category)).slice(0, 3);
  const s = svc[a.service];
  write(p, render({
    path: p, active: 'blog', ogType: 'article',
    title: a.seoTitle || a.title, description: a.description,
    schema: [breadcrumbSchema(crumbs), {
      '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.description,
      datePublished: a.date, dateModified: a.date, mainEntityOfPage: canonicalFor(p),
      image: C.siteUrl + '/assets/images/brand/og-image.png',
      author: { '@type': 'Organization', name: C.name, url: C.siteUrl + '/' }, publisher: { '@id': ORG_ID(), '@type': 'Organization', name: C.name, logo: { '@type': 'ImageObject', url: C.siteUrl + '/assets/images/brand/logo.png' } },
      articleSection: catLabel(a.category),
    }],
    body: (rel) => `
<article>
  <header class="page-hero">
    <div class="container">
      ${breadcrumbs(crumbs, rel)}
      <a class="post-cat" href="${rel}blog/index.html?category=${a.category}" style="text-decoration:none">${esc(catLabel(a.category))}</a>
      <h1 class="mt-2" style="max-width:28ch">${esc(a.title)}</h1>
      <p class="lead">${esc(a.description)}</p>
      <div class="article-meta">
        <span>${icon('user')} ${esc(C.name)} team</span>
        <span>${icon('calendar')} <time datetime="${a.date}">Last reviewed ${fmtDate(a.date)}</time></span>
        <span>${icon('clock')} ${readingTime(a.body)} min read</span>
      </div>
    </div>
  </header>
  <div class="section">
    <div class="container article-layout">
      <div class="prose">
        ${a.body}
        <p class="disclaimer">This article is for general information only and reflects our understanding at the time of the last review. It is not legal, tax or financial advice for your specific situation. Laws, rates, forms and due dates change, so please verify on the relevant official portal or <a href="${rel}contact.html">contact us</a> before acting.</p>
      </div>
      <aside class="article-aside" aria-label="Article tools">
        ${toc.length ? `<div class="aside-card toc"><h2 style="font-size:1.1rem">On this page</h2><ol>${toc.map((t) => `<li><a href="#${t.id}">${esc(t.t)}</a></li>`).join('')}</ol></div>` : ''}
        <div class="aside-card aside-dark on-dark">
          <h3>Need help with this?</h3>
          <p style="color:#B9D0CC;font-size:.92rem">Our ${esc(s.navLabel)} service covers it end to end.</p>
          <a class="btn btn-primary btn-block" href="${rel}services/${s.file}">View service</a>
          <a class="btn btn-ghost-light btn-block mt-2" href="${waLink()}" target="_blank" rel="noopener">${icon('whatsapp')} Ask on WhatsApp</a>
        </div>
      </aside>
    </div>
  </div>
</article>
<section class="section tight white" aria-labelledby="rel-h">
  <div class="container">
    <div class="title-row"><h2 id="rel-h">Related articles</h2></div>
    <div class="post-grid">${related.map((r) => postCard(r, rel, 'h3')).join('')}</div>
  </div>
</section>
${ctaBand({ rel })}`,
  }), { priority: '0.6' });
}

/* ============================== LEGAL ============================== */
const updated = fmtDate(BUILD_DATE);
const legalPage = (file, name, title, description, html) => write(file, render({
  path: file, title, description, schema: [breadcrumbSchema([crumbsHome, { name, path: file }])],
  body: (rel) => `
<section class="page-hero"><div class="container">${breadcrumbs([crumbsHome, { name, path: file }], rel)}<h1>${name}</h1><p class="legal-updated">Last updated: ${updated}</p></div></section>
<section class="section white"><div class="container narrow prose legal">
<div class="placeholder-box mb-0" style="margin-bottom:24px">${icon('info')} <strong>Review before launch:</strong> this is a starting template written for this website. Have it reviewed by a legal professional and update it if your data practices change.</div>
${typeof html === 'function' ? html(rel) : html}
</div></section>`,
}), { priority: '0.3' });

legalPage('privacy-policy.html', 'Privacy Policy', 'Privacy Policy | MH FinEdge Consulting', 'How MH FinEdge Consulting collects, uses and protects personal information shared through this website.', (rel) => `
<p>This Privacy Policy explains how ${esc(C.name)} ("we", "us") handles personal information collected through this website. We are committed to handling your information responsibly and in line with applicable Indian law, including the Digital Personal Data Protection Act, 2023 as it applies.</p>
<h2>Information we collect</h2>
<ul><li><strong>Enquiry details</strong> you submit through our forms: name, phone number, email address, business name (optional), the service you need and your message.</li><li><strong>Communications</strong> you send us by phone, email or WhatsApp.</li><li><strong>Technical information</strong> such as IP address and browser type, which our hosting provider may log for security and to protect the form against spam.</li></ul>
<h2>How we use your information</h2>
<ul><li>To respond to your enquiry and discuss the services you asked about</li><li>To provide services you engage us for</li><li>To protect our website from spam and misuse</li><li>To meet legal obligations</li></ul>
<p>We do not sell your personal information, and we do not use it for unrelated marketing without your consent.</p>
<h2>Legal basis and consent</h2>
<p>We process enquiry information on the basis of the consent you give when submitting the form, and to take steps at your request before entering into an engagement. You may withdraw consent at any time by contacting us.</p>
<h2>Sharing</h2>
<p>Your information is shared only with service providers needed to operate this website and our communications (for example, our website host and email provider), or where required by law. When you engage us for a service, information is submitted to government portals only as needed to carry out that service.</p>
<h2>Retention</h2>
<p>Enquiry information is retained only as long as needed to respond and for reasonable record-keeping, after which it is deleted. Client records connected with services are retained as required by applicable law.</p>
<h2>Security</h2>
<p>We use reasonable technical and organisational measures to protect your information, including encrypted (HTTPS) transmission. No method of transmission over the internet is completely secure.</p>
<h2>Cookies and analytics</h2>
<p>This website does not set advertising cookies. Fonts are loaded from Google Fonts, which may receive your IP address. If we add analytics in the future, we will update this policy.</p>
<h2>Your rights</h2>
<p>You may ask to access, correct or delete the personal information we hold about you, or raise a concern, by contacting us using the details below.</p>
<h2>Contact</h2>
<p>${esc(C.name)}, ${C.city}, ${C.region}<br>Email: <a href="mailto:${C.email}">${C.email}</a><br>Phone: <a href="${telLink(0)}">${C.phones[0].display}</a></p>`);

legalPage('terms.html', 'Terms of Use', 'Terms of Use | MH FinEdge Consulting', 'Terms governing the use of the MH FinEdge Consulting website and the information published on it.', (rel) => `
<p>By using this website you agree to these Terms of Use. If you do not agree, please do not use the website.</p>
<h2>About us and scope of services</h2>
<p>${esc(C.name)} provides accounting, bookkeeping, tax-return preparation and filing, registration and compliance support services. We are not a firm of practising Chartered Accountants, Company Secretaries or Cost Accountants. We do not undertake statutory audits, tax audits, or any attestation or certification that the law reserves for licensed practitioners. Where a filing requires such certification, we will inform you.</p>
<h2>Information on this website</h2>
<p>Content on this website, including service pages and articles, is general information only. It is not legal, tax or financial advice for your situation. Laws, rates, forms and due dates change frequently; always verify current requirements with the relevant authority or a professional before acting.</p>
<h2>No engagement through the website</h2>
<p>Submitting an enquiry does not create a client relationship. An engagement begins only when the scope and fees have been agreed with you.</p>
<h2>Accuracy and responsibility</h2>
<p>We make reasonable efforts to keep information accurate but make no warranty that it is complete or current. Clients are responsible for the accuracy and completeness of documents and information they provide to us.</p>
<h2>Intellectual property</h2>
<p>The content, design, logo and branding on this website belong to ${esc(C.name)} and may not be copied or reused without permission, except for personal, non-commercial reference.</p>
<h2>External links</h2>
<p>Links to government portals and other websites are provided for convenience. We are not responsible for their content or availability.</p>
<h2>Limitation of liability</h2>
<p>To the extent permitted by law, ${esc(C.name)} is not liable for any loss arising from reliance on the general information on this website.</p>
<h2>Governing law</h2>
<p>These terms are governed by the laws of India, and courts in ${C.city}, ${C.region} shall have jurisdiction.</p>
<h2>Contact</h2>
<p>Questions about these terms: <a href="mailto:${C.email}">${C.email}</a> · <a href="${rel}contact.html">Contact page</a></p>`);

/* ============================== 404 ============================== */
// Uses root-absolute asset paths so it renders correctly at any URL depth.
write('404.html', render({
  path: '404.html', title: 'Page not found | MH FinEdge Consulting', description: 'The page you are looking for could not be found. Explore accounting, tax and compliance services from MH FinEdge Consulting.', noindex: true,
  body: (rel) => `<section class="notfound"><div class="container narrow"><div class="code">404</div><h1>We couldn't find that page.</h1><p class="lead" style="margin-inline:auto">It may have moved, or the link may be incorrect. Try one of these instead:</p><div class="btn-row" style="justify-content:center"><a class="btn btn-dark" href="${rel}index.html">Go to homepage</a><a class="btn btn-outline" href="${rel}services.html">View services</a><a class="btn btn-outline" href="${rel}contact.html">Contact us</a></div></div></section>`,
}).replace(/(href|src)="(assets|index\.html|services|blog|about|contact|why|privacy|terms|sitemap|send-enquiry)/g, '$1="/$2'), { sitemap: false });

/* ============================== SITEMAP + ROBOTS ============================== */
const sm = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${written.map((w) => `  <url><loc>${canonicalFor(w.rel)}</loc><lastmod>${BUILD_DATE}</lastmod><priority>${w.priority}</priority></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sm);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *
Allow: /
Disallow: /includes/
Disallow: /storage/
Disallow: /send-enquiry.php

Sitemap: ${C.siteUrl}/sitemap.xml
`);

// Service allow-list for server-side validation of the enquiry form
fs.writeFileSync(path.join(OUT, 'includes/services.json'), JSON.stringify([...categories.flatMap((c) => c.items.map((i) => i.label)), 'Other / Not sure'], null, 2));

// Brand files
const brandDir = path.join(OUT, 'assets/images/brand');
fs.mkdirSync(brandDir, { recursive: true });
// Logo files (PNG, from the client's artwork) live in assets/images/brand/ and are not generated.

console.log(`Built ${written.length + 1} pages → ${OUT}\nSite URL: ${C.siteUrl}`);
if (/example\.com|yourdomain\.com/.test(C.siteUrl)) console.log('⚠  SITE_URL is still a placeholder (' + C.siteUrl + '). Replace it with your real domain before deploying.');
