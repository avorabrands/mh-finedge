# Deployment (Vercel)

The site is plain static files at the repository root, so Vercel needs no build.

## Vercel project settings
- Framework Preset: **Other**
- Build Command: *(empty)*
- Output Directory: *(empty / root)*
- Root Directory: *(empty)*
Then push to the connected GitHub repo (`avorabrands/mh-finedge`) and Vercel deploys automatically.

## Enquiry form
The form validates in the browser, then opens WhatsApp with the enquiry pre-filled (nothing is stored on a server).
To email enquiries instead:
1. Create a free form at https://formspree.io (deliver to mhfinedgeconsulting@gmail.com).
2. Open `assets/js/forms.js` and set `FORM_CONFIG.endpoint` to the form URL, e.g. `'https://formspree.io/f/abcdwxyz'`.

## Editing
- Business details (phone, email, WhatsApp, address) appear in every page's header/footer/contact block. Use find-and-replace across the project to change them.
- Colours and typography: CSS variables at the top of `assets/css/style.css`.
- Domain: canonical URLs, Open Graph tags, `sitemap.xml` and `robots.txt` use `https://www.mhfinedge.co.in`. Find-and-replace it if the live domain differs.

## Custom domain
Vercel project → Settings → Domains → add the domain and set the DNS records it shows.
