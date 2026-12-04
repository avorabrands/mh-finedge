// Knowledge Centre articles. Evergreen explainers only: no rates, thresholds or
// due dates that can go out of date. Each article carries a "last reviewed" date.
// To add an article: append an object below and run `node src/build.js`.

const categories = [
  { id: 'income-tax', label: 'Income Tax Updates' },
  { id: 'gst', label: 'GST Updates' },
  { id: 'business-registration', label: 'Business Registration' },
  { id: 'startup-compliance', label: 'Startup Compliance' },
  { id: 'accounting', label: 'Accounting' },
  { id: 'payroll', label: 'Payroll and Labour Compliance' },
  { id: 'import-export', label: 'Import and Export' },
];

const articles = [
  {
    slug: 'income-tax-return-document-checklist', seoTitle: 'Income Tax Return Document Checklist (India)',
    category: 'income-tax',
    title: 'Preparing for Your Income Tax Return: A Practical Document Checklist',
    description: 'What to gather before filing your income tax return in India, and why reconciling with AIS and Form 26AS first saves time and avoids mismatches.',
    date: '2026-12-04', service: 'income-tax',
    body: `
<p>Most delays in filing an income tax return are not about the return itself. They come from hunting for documents at the last minute. A little preparation makes the process faster and reduces the chance of a mismatch notice later.</p>
<h2 id="start-with-ais">Start with what the department already knows</h2>
<p>The Income Tax Department receives information about your income from employers, banks, brokers and other reporting entities. You can view it on the official e-filing portal in the <strong>Annual Information Statement (AIS)</strong>, the <strong>Taxpayer Information Summary (TIS)</strong> and <strong>Form 26AS</strong>.</p>
<p>Before collecting anything else, download these and review them. If something is reported that you do not recognise, or an amount is wrong, it is better to know before you file than after.</p>
<h2 id="checklist">The core checklist</h2>
<h3>Identity and access</h3>
<ul><li>PAN, and confirmation that it is linked with Aadhaar</li><li>Login access to the income tax e-filing portal</li><li>Bank account details (the account should be pre-validated on the portal for refunds)</li></ul>
<h3>Income documents</h3>
<ul><li>Salary certificate (Form 16) and payslips, if salaried</li><li>Interest certificates from banks and post office deposits</li><li>Capital gains statements from brokers and mutual fund registrars</li><li>Rent received, with tenant details, if you own let-out property</li><li>Business or professional income records: books of account, or at least bank statements and invoices</li></ul>
<h3>Deductions and payments</h3>
<ul><li>Proof of eligible investments, insurance premiums and other deductions you intend to claim</li><li>Home loan interest certificate, if applicable</li><li>Challans for advance tax or self-assessment tax paid</li></ul>
<h2 id="regime">Choosing a tax regime</h2>
<p>Individuals can generally choose between the default and the alternative tax regime, subject to conditions. The better option depends on your income level and which deductions you are eligible for. Because slabs and rules are revised from time to time, compare both using the provisions applicable to the year you are filing for.</p>
<h2 id="common-mistakes">Common mistakes to avoid</h2>
<ul><li>Ignoring small interest income from savings accounts or deposits</li><li>Not reporting capital gains because the amount felt small</li><li>Claiming deductions without supporting proof</li><li>Choosing a return form that does not match your income sources</li><li>Filing but forgetting to e-verify the return</li></ul>
<div class="callout"><strong>Note:</strong> Tax laws, return forms and due dates change. Always confirm current requirements on the official e-filing portal or with a professional before you file.</div>
<h2 id="how-we-help">How we can help</h2>
<p>We reconcile your documents with AIS and Form 26AS, confirm the right return form, show you the computation before filing, and complete e-verification with you.</p>`,
  },
  {
    slug: 'gst-registration-who-needs-it', seoTitle: 'GST Registration: Who Needs It & What to Prepare',
    category: 'gst',
    title: 'GST Registration: Who Needs It and What to Prepare',
    description: 'A plain-language guide to when GST registration becomes mandatory, when voluntary registration makes sense, and the documents you will need.',
    date: '2026-12-04', service: 'gst-registration',
    body: `
<p>Many small businesses are unsure whether they need to register under GST. The answer depends on a few factors, and it is worth getting right. Registering late can mean paying tax you never collected from customers.</p>
<h2 id="mandatory">When registration is mandatory</h2>
<p>Broadly, a business must register under GST in two kinds of situations:</p>
<ul><li><strong>Turnover-based:</strong> when aggregate turnover crosses the threshold prescribed for its state and type of supply (goods or services).</li><li><strong>Activity-based:</strong> in certain cases regardless of turnover, for example specified inter-state supplies of goods, selling through e-commerce operators that collect tax at source, or acting as a casual or non-resident taxable person.</li></ul>
<p>Thresholds and categories are set by law and notifications, and they can change. Check the current position on the official GST portal or with a professional before deciding.</p>
<h2 id="voluntary">When voluntary registration makes sense</h2>
<p>Even below the threshold, registration can be useful if:</p>
<ul><li>Your customers are GST-registered businesses that want to claim input tax credit</li><li>You buy significant inputs on which you pay GST and want to claim credit</li><li>You plan to sell online or across states soon</li></ul>
<p>Remember that registration brings an ongoing obligation to file returns, even for periods with no sales.</p>
<h2 id="schemes">Regular scheme or composition scheme?</h2>
<p>Eligible small businesses can opt for the composition scheme, which offers simpler compliance and tax at a fixed rate on turnover, but without input tax credit and with restrictions on certain supplies. The regular scheme allows credit and inter-state sales. The right choice depends on your margins, customers and growth plans.</p>
<h2 id="documents">Documents usually required</h2>
<ul><li>PAN of the business or proprietor</li><li>Aadhaar and photographs of the proprietor, partners or directors</li><li>Proof of constitution, such as a partnership deed or certificate of incorporation</li><li>Proof of principal place of business, with owner's consent if rented or shared</li><li>Bank account details</li><li>Authorisation for the signatory</li></ul>
<h2 id="after">After you register</h2>
<p>Set up GST-compliant invoices, understand your return frequency, and diarise due dates from the very first period. Missing nil returns is one of the most common, and most avoidable, sources of late fees.</p>
<div class="callout"><strong>Note:</strong> This article is a general guide and does not cover every situation. Confirm current thresholds and rules on the official GST portal.</div>`,
  },
  {
    slug: 'private-limited-vs-llp-vs-partnership', seoTitle: 'Private Limited vs LLP vs Partnership: Which to Choose?',
    category: 'business-registration',
    title: 'Private Limited Company, LLP or Partnership: Choosing the Right Structure',
    description: 'Compare the most common business structures in India on liability, compliance, funding and flexibility, and how to decide which one fits your plans.',
    date: '2026-12-04', service: 'business-registration',
    body: `
<p>One of the first decisions a founder makes is also one of the most lasting: which legal structure to use. Here is a practical comparison of the three most common options for small and growing businesses.</p>
<h2 id="comparison">At a glance</h2>
<div class="table-wrap"><table><thead><tr><th>Aspect</th><th>Private Limited Company</th><th>LLP</th><th>Partnership Firm</th></tr></thead><tbody>
<tr><td>Liability of owners</td><td>Limited to shares</td><td>Limited to agreed contribution</td><td>Unlimited</td></tr>
<tr><td>Separate legal entity</td><td>Yes</td><td>Yes</td><td>No</td></tr>
<tr><td>Raising equity funding</td><td>Well suited</td><td>Limited</td><td>Not suited</td></tr>
<tr><td>Ongoing compliance</td><td>Highest</td><td>Moderate</td><td>Lowest</td></tr>
<tr><td>Registration</td><td>With the Ministry of Corporate Affairs</td><td>With the Ministry of Corporate Affairs</td><td>Deed; registration with the state Registrar of Firms is optional but advisable</td></tr>
</tbody></table></div>
<h2 id="company">When a private limited company fits</h2>
<p>Choose a company if you plan to bring in investors, issue employee stock options, or build credibility with larger clients and lenders. In return, expect more formal governance: board meetings, statutory registers, audited accounts and annual filings with the Registrar of Companies.</p>
<h2 id="llp">When an LLP fits</h2>
<p>An LLP suits professional practices and businesses that want limited liability and a separate legal identity, but do not plan to raise equity investment. Compliance is lighter than a company, although annual filings are still mandatory.</p>
<h2 id="partnership">When a partnership fits</h2>
<p>A partnership is quick and inexpensive to set up and is governed mainly by the partnership deed. The trade-off is unlimited liability, so it is better suited to smaller ventures where partners know each other well.</p>
<h2 id="questions">Questions to ask yourself</h2>
<ul><li>Will I need outside investors in the next few years?</li><li>How much personal risk am I comfortable with?</li><li>What compliance cost can the business support today?</li><li>Do my target customers expect a particular structure?</li></ul>
<p>There is no universally right answer. The right structure is the one that matches your plans, and it is easier to start correctly than to convert later.</p>`,
  },
  {
    slug: 'first-year-compliance-for-new-companies', seoTitle: 'First-Year Compliance Checklist for New Companies',
    category: 'startup-compliance',
    title: 'The First Year After Incorporation: A Compliance Framework for New Companies',
    description: 'The recurring and one-time compliances a new private limited company should plan for in its first year, organised so nothing is missed.',
    date: '2026-12-04', service: 'mca-services',
    body: `
<p>Incorporation is the start, not the finish. A new company takes on a set of obligations from its very first day. Founders who organise them early avoid fees, penalties and stressful catch-up work later.</p>
<h2 id="immediately">Soon after incorporation</h2>
<ul><li><strong>Bank account:</strong> open a current account in the company's name and deposit share subscription money.</li><li><strong>Auditor:</strong> the board appoints the first auditor within the time allowed by law.</li><li><strong>Commencement of business:</strong> companies with share capital generally file a declaration before commencing business.</li><li><strong>Statutory registers:</strong> set up registers of members, directors and other required records.</li><li><strong>Share certificates:</strong> issue certificates to subscribers within the prescribed time.</li></ul>
<h2 id="tax-registrations">Tax and business registrations</h2>
<p>Depending on your activities, you may need GST registration, professional tax enrolment, a Shops and Establishments registration, and TAN-based TDS compliance once you start making specified payments.</p>
<h2 id="recurring">Recurring obligations to diarise</h2>
<div class="table-wrap"><table><thead><tr><th>Area</th><th>Typical frequency</th></tr></thead><tbody>
<tr><td>Bookkeeping and reconciliations</td><td>Monthly</td></tr>
<tr><td>GST returns (if registered)</td><td>Monthly or quarterly</td></tr>
<tr><td>TDS deposits and statements</td><td>Monthly deposits, quarterly statements</td></tr>
<tr><td>PF, ESI and professional tax (if applicable)</td><td>Monthly</td></tr>
<tr><td>Board meetings</td><td>As required by law during the year</td></tr>
<tr><td>Director KYC</td><td>Annual</td></tr>
<tr><td>Financial statements and annual return with ROC</td><td>Annual</td></tr>
<tr><td>Income tax return</td><td>Annual</td></tr>
</tbody></table></div>
<h2 id="tips">Practical tips</h2>
<ul><li>Keep personal and company expenses strictly separate from day one.</li><li>Record every board decision in minutes. It saves time during funding and due diligence.</li><li>Keep a single compliance calendar shared by the founders.</li></ul>
<div class="callout"><strong>Note:</strong> Exact due dates and applicability depend on your company's facts and current law. Use this as a planning framework, not a substitute for advice.</div>`,
  },
  {
    slug: 'why-monthly-bookkeeping-matters', seoTitle: 'Why Monthly Bookkeeping Matters for Small Businesses',
    category: 'accounting',
    title: 'Why Monthly Bookkeeping Matters for Small Businesses',
    description: 'How keeping books up to date every month improves cash-flow visibility, simplifies GST and income tax filing, and prepares your business for loans and investors.',
    date: '2026-12-04', service: 'accounting',
    body: `
<p>For many small businesses, bookkeeping happens once a year, when the tax return is due. It works, until it doesn't. Here is why a monthly rhythm is worth the effort.</p>
<h2 id="visibility">You see problems while you can still fix them</h2>
<p>Monthly books tell you which customers are slow to pay, which costs are creeping up, and whether you are actually profitable. A year-end view tells you the same things eleven months too late.</p>
<h2 id="tax">Tax filings become a by-product</h2>
<p>When sales, purchases and expenses are recorded and reconciled every month, GST returns and TDS statements can be prepared directly from the books. Year-end income tax work shrinks to review rather than reconstruction.</p>
<h2 id="credit">Input tax credit is protected</h2>
<p>Regular reconciliation of purchases against supplier filings helps you spot missing invoices early, while there is still time to follow up with the supplier.</p>
<h2 id="finance">Loans and investors expect it</h2>
<p>Banks, lenders and investors ask for up-to-date financial statements. Having them ready speeds up applications and builds credibility.</p>
<h2 id="routine">A simple monthly routine</h2>
<ol><li>Collect all sales and purchase invoices and expense bills.</li><li>Record them in your accounting software.</li><li>Reconcile bank and cash balances.</li><li>Review receivables and payables.</li><li>Look at a one-page profit and cash summary.</li></ol>
<p>Whether you do it yourself or work with us, consistency matters more than complexity.</p>`,
  },
  {
    slug: 'epf-esi-professional-tax-employer-guide', seoTitle: 'EPF, ESI & Professional Tax: A First-Time Employer Guide',
    category: 'payroll',
    title: 'EPF, ESI and Professional Tax: An Introduction for First-Time Employers',
    description: 'An overview of the three payroll-linked compliances most employers in Karnataka encounter: what each covers and how to stay on track.',
    date: '2026-12-04', service: 'payroll-compliance',
    body: `
<p>Hiring your first employees is a milestone. It also brings employer obligations that many founders discover only when a notice arrives. Here is a short introduction to the three you are most likely to meet in Karnataka.</p>
<h2 id="epf">Employees' Provident Fund (EPF)</h2>
<p>EPF is a retirement savings scheme administered by the Employees' Provident Fund Organisation. Once an establishment is covered, both employer and employee contribute a share of wages every month, filed through the EPFO employer portal. Each employee has a Universal Account Number (UAN) that stays with them across jobs.</p>
<h2 id="esi">Employees' State Insurance (ESI)</h2>
<p>ESI provides medical and cash benefits to covered employees and their families. Coverage depends on factors such as the number of employees, wage levels and whether the area is notified. Contributions are filed monthly on the ESIC portal.</p>
<h2 id="pt">Professional Tax in Karnataka</h2>
<p>Professional tax is levied by the state. In Karnataka there are two registrations to know:</p>
<ul><li><strong>PTEC (Enrolment Certificate):</strong> for the professional tax payable by the business or professional itself.</li><li><strong>PTRC (Registration Certificate):</strong> for employers who deduct professional tax from employees' salaries and pay it to the state.</li></ul>
<h2 id="labour-codes">A note on the labour codes</h2>
<p>India has consolidated many earlier labour laws into new labour codes, and related rules continue to be notified. Coverage criteria, wage definitions and procedures may be affected, so review your obligations against the current provisions rather than older guidance.</p>
<h2 id="stay-on-track">Staying on track</h2>
<ul><li>Register as soon as you become liable, not after the first inspection.</li><li>Run contributions from the same payroll data used for salary TDS.</li><li>Update joiners and leavers on each portal every month.</li><li>Review coverage whenever headcount or salary structures change.</li></ul>
<div class="callout"><strong>Note:</strong> Thresholds and contribution rates are set by law and may change. Confirm current requirements on the official EPFO, ESIC and Karnataka commercial taxes portals.</div>`,
  },
  {
    slug: 'iec-ad-code-icegate-explained', seoTitle: 'IEC, AD Code & ICEGATE Explained for New Exporters',
    category: 'import-export',
    title: 'Starting to Export? IEC, AD Code and ICEGATE Explained',
    description: 'The three registrations most first-time exporters need: what each one is, who issues it, and the order in which to complete them.',
    date: '2026-12-04', service: 'import-export',
    body: `
<p>Your first export order is exciting. To make sure the shipment is not held up at the port, put three registrations in place before goods are ready to move.</p>
<h2 id="iec">1. Import Export Code (IEC)</h2>
<p>The IEC is a ten-character code issued online by the Directorate General of Foreign Trade (DGFT), linked to your business PAN. It is required for most imports and exports of goods. The IEC does not expire, but it must be <strong>updated online every year</strong>, even when nothing has changed.</p>
<h2 id="ad-code">2. Authorised Dealer (AD) Code</h2>
<p>The AD code identifies the bank account through which your export proceeds will be received. You request it from your bank, which must be authorised to deal in foreign exchange. The code is then registered with customs at each port from which you will export.</p>
<h2 id="icegate">3. ICEGATE registration</h2>
<p>ICEGATE is the Indian Customs electronic gateway. Registration lets you file and track customs documents online and is relevant for tracking shipping bills and export-related refunds.</p>
<h2 id="order">The right order</h2>
<ol><li>Make sure your PAN, address and bank details are consistent everywhere.</li><li>Obtain your IEC from DGFT.</li><li>Get the AD code letter from your bank and register it at the port.</li><li>Complete ICEGATE registration.</li><li>Share the details with your customs broker before the first shipment.</li></ol>
<h2 id="gst-link">Don't forget GST</h2>
<p>Exports have their own GST treatment, and the way you export affects how you claim refunds. Plan your GST approach alongside these registrations.</p>
<div class="callout"><strong>Note:</strong> Procedures on the DGFT, ICEGATE and customs systems are updated periodically. Check the official portals for the latest steps.</div>`,
  },
];

module.exports = { categories, articles };
