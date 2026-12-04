# MH FinEdge Consulting: Website Deployment Guide (Hostinger)

## 1. Project structure

```
MH Finedge/
├── src/                      ← source you edit (content + templates)
│   ├── config.js             ← business details, domain, founders (single source of truth)
│   ├── content/services.js   ← all service categories and service-page content
│   ├── content/blog.js       ← Knowledge Centre articles
│   ├── layout.js             ← header, footer, forms, shared components
│   ├── icons.js              ← original line icon set
│   └── build.js              ← generates every page into public_html/
├── public_html/              ← upload THIS folder's contents to Hostinger
│   ├── index.html, about.html, services.html, why-choose-us.html, contact.html
│   ├── privacy-policy.html, terms.html, 404.html
│   ├── services/*.html       ← 9 service landing pages
│   ├── blog/index.html + 7 article pages
│   ├── assets/css (style.css, responsive.css), assets/js (main.js, forms.js), assets/images
│   ├── send-enquiry.php      ← secure form handler
│   ├── includes/             ← config sample + service allow-list (web access blocked)
│   ├── storage/              ← enquiry CSV backup + rate-limit data (web access blocked)
│   ├── sitemap.xml, robots.txt, .htaccess
└── .claude/launch.json       ← local preview (php -S localhost:8080 -t public_html)
```

Pages are pre-rendered static HTML. Each page holds its full header, footer, meta tags and structured data, which is best for SEO and speed. **Edit files in `src/`, then rebuild.** Don't hand-edit the generated HTML, because the next build overwrites it.

```bash
node src/build.js
```

## 2. Before you upload: required steps

1. **Set your domain.** Rebuild with your real domain so canonical URLs, the sitemap and Open Graph tags are correct:
   ```bash
   SITE_URL=https://www.yourdomain.com node src/build.js
   ```
   (Or change `siteUrl` in `src/config.js`.) The build warns while it is still `example.com`.
2. **Pick www or non-www.** `.htaccess` redirects to `www.` by default. If you want the bare domain, swap that rule and use the bare domain in `SITE_URL`. If you preview on Hostinger's temporary `*.hostingersite.com` address first, comment out the two `www` rewrite lines until the real domain is connected.
3. **Fill the placeholders.** See `LAUNCH-CHECKLIST.md`.

## 3. Upload to Hostinger

1. hPanel → **Websites → Manage → File Manager** → open `public_html/` (for an add-on domain: `domains/yourdomain.com/public_html/`).
2. Delete Hostinger's default `default.php` / `index.php` placeholder if present.
3. Upload **the contents** of the local `public_html/` folder, not the folder itself. A quick way is to zip the contents locally, upload the zip, then use **Extract**.
4. Make sure hidden files were uploaded (`.htaccess`, `includes/.htaccess`, `storage/.htaccess`). In File Manager, enable "Show hidden files".
5. hPanel → **Security → SSL**: install or activate the free SSL. After HTTPS works, you can uncomment the HSTS line in `.htaccess`.
6. hPanel → **Advanced → PHP Configuration**: PHP **8.1 or newer** (8.2+ recommended).

## 4. Configure the enquiry form (email delivery)

The form shows "sent" **only** when the server confirms the email was delivered. Until it is configured, visitors see a clear error with your phone and WhatsApp details.

1. hPanel → **Emails** → create a mailbox on your domain, e.g. `enquiries@yourdomain.com`.
2. Copy `public_html/includes/config.sample.php` to a file named **`mhfe-config.php` in the folder *above* `public_html`** (most secure, because it can't be reached from the web). Example: `/home/u123456789/domains/yourdomain.com/mhfe-config.php`.
   - Alternative: save it as `public_html/includes/config.php`. That folder is blocked from web access by `.htaccess`.
3. Edit the copy:
   - `to_email`: where enquiries should arrive (currently mhfinedgeconsulting@gmail.com).
   - `from_email` and SMTP `username`: the mailbox you created on your domain. Don't use the Gmail address as the sender; it will be rejected or marked as spam.
   - SMTP `password`: that mailbox's password.
   - `smtp.hostinger.com`, port `465`, `secure` `ssl` (or port `587` with `tls`).
   - `allowed_hosts`: your domain names.
   - `secret`: any long random string.
   - If you placed the file above `public_html`, set `storage_dir` to `__DIR__ . '/public_html/storage'` (adjust to your path).
4. Test: submit the form on the live site, confirm the email arrives, and check that **Reply** goes to the enquirer.
5. Deliverability: in hPanel → Emails → DNS settings, make sure the SPF, DKIM and DMARC records are set (Hostinger offers one-click setup).

**Built-in protections:** server-side validation, input sanitisation, a check that the service is on the allowed list, an email header-injection guard, a hidden honeypot field, a minimum fill time, a per-IP limit of 5 submissions per hour (configurable), a link limit, request size limits, and CSV-formula escaping in the backup log. Credentials stay on the server only.

**Enquiry backup:** with `log_enquiries => true`, each enquiry is also appended to `storage/enquiries.csv` (blocked from the web). Download it periodically from File Manager, and delete old rows in line with the Privacy Policy.

## 5. Search engine setup

1. **Google Search Console**: add the property (Domain property via DNS is recommended). Or use the HTML-tag method: paste the meta tag into the commented line in `src/layout.js` (look for `google-site-verification`), rebuild and upload.
2. Submit `https://www.yourdomain.com/sitemap.xml`.
3. **Google Business Profile**: create or claim it with the same name, phones and address as the website. This is the biggest local-SEO factor for "… in Bangalore" searches. Once the street address is confirmed, add it to `src/config.js` (`streetAddress`, `postalCode`) so the structured data includes it.
4. Bing Webmaster Tools: import from Search Console.
5. Optional analytics: add your GA4 snippet in `head()` in `src/layout.js`, and update the Privacy Policy's "Cookies and analytics" section. The form already sends a `generate_lead` event when `gtag` exists.

No ranking can be guaranteed. Results depend on content, reviews, links and competition over time.

## 6. Logo files

The site uses your own logo artwork, with the background removed, from `public_html/assets/images/brand/`:

| File | Used for |
|---|---|
| `logo-horizontal.webp` / `.png` | header and mobile menu |
| `logo-horizontal-light.webp` / `.png` | footer (dark background, white lettering) |
| `logo-full.png`, `logo-full-light.png` | full stacked logo for print or other use |
| `mark.png` | the MH symbol on its own |
| `favicon-32.png`, `favicon-64.png`, `apple-touch-icon.png`, `icon-512.png` | browser tab and home-screen icons |
| `logo.png`, `og-image.png` | search results (structured data) and link previews on WhatsApp, LinkedIn and others |

To update the logo later, replace these files and keep the same names. If you have the original vector file (AI, SVG or PDF) from your designer, send it over; it will give sharper edges than the PNGs made from a JPG.

## 7. Common edits

| Task | Where |
|---|---|
| Phone, email, WhatsApp, address, social links | `src/config.js` |
| Founder qualification, photo, LinkedIn | `src/config.js` → `founders` (photo at `assets/images/founders/name.webp`, square, about 600 px) |
| Service page wording, FAQs, documents | `src/content/services.js` |
| Add a blog article | append to `src/content/blog.js`, then rebuild (sitemap, listing and related links update automatically) |
| Google Map | `contact.html` map placeholder: see the comment in `src/build.js` (search `map-placeholder`) |
| Colours and typography | CSS variables at the top of `public_html/assets/css/style.css` |

After any edit: `SITE_URL=https://www.yourdomain.com node src/build.js`, then re-upload the changed files.

## 8. Local preview

```bash
php -S localhost:8080 -t public_html
```
Open http://localhost:8080. Without a mail config the form correctly reports "not configured / not sent".
