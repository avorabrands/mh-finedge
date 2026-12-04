// ─────────────────────────────────────────────────────────────
// Single source of truth for business details.
// Change values here, then run:  node src/build.js
// ─────────────────────────────────────────────────────────────
module.exports = {
  // Live domain (no trailing slash). Can be overridden with SITE_URL=… node src/build.js
  siteUrl: (process.env.SITE_URL || 'https://www.mhfinedge.co.in').replace(/\/$/, ''),

  name: 'MH FinEdge Consulting',
  shortName: 'MH FinEdge',
  tagline: 'Your Compliance. Our Responsibility.',
  descriptor: 'Accounting • Taxation • Advisory',
  positioning: 'One-stop support for startups, businesses and individuals.',

  city: 'Bengaluru',
  cityAlt: 'Bangalore',
  region: 'Karnataka',
  country: 'India',
  // ⚠ PLACEHOLDER — full office address not yet provided. Leave '' to hide.
  streetAddress: '',
  postalCode: '',

  phones: [
    { display: '+91 63056 39455', tel: '+916305639455' },
    { display: '+91 63050 93384', tel: '+916305093384' },
  ],
  // Primary WhatsApp number (subject to confirmation by the business)
  whatsapp: '916305639455',
  whatsappText: 'Hello MH FinEdge Consulting, I would like to enquire about your services.',
  email: 'mhfinedgeconsulting@gmail.com',

  // ⚠ PLACEHOLDER — add profile URLs when available; empty entries are hidden.
  social: { linkedin: '', instagram: '', facebook: '' },

  founders: [
    {
      name: 'G Manikanta',
      initials: 'M',
      role: 'Co-Founder',
      qualification: 'Semi-qualified Chartered Accountant (CA Finalist)',
      photo: 'assets/images/founders/manikanta.webp',
      // Short profile for the About page. Keep to verified facts only.
      bio: 'Manikanta co-founded MH FinEdge Consulting and is at the Final stage of the Chartered Accountancy course. That training covers financial reporting, direct and indirect tax, and corporate law, which is the ground most of our clients need help with: books of account, income tax returns, GST and company filings. He works with clients directly, from the first conversation to the final acknowledgement.',
      linkedin: '',
    },
    {
      name: 'T Harikrishna',
      initials: 'H',
      role: 'Co-Founder',
      qualification: 'Semi-qualified Cost and Management Accountant (CMA Finalist)',
      photo: 'assets/images/founders/harikrishna.webp',
      bio: 'Harikrishna co-founded MH FinEdge Consulting and is at the Final stage of the Cost and Management Accountancy course. His training in cost and management accounting, taxation and business laws suits the routine work a growing business has to keep on schedule, such as payroll compliance, GST returns and monthly accounts. He works with clients directly and keeps track of their recurring due dates.',
      linkedin: '',
    },
  ],
  // Team-level statement taken from the brand poster (kept general on purpose).
  teamCredential: 'CA and CMA finalists',
};
