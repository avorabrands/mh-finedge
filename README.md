# MH FinEdge Consulting website

Plain static site: **HTML + Bootstrap 5.3 + CSS + JavaScript**. No build step, no PHP, no Node.

```
index.html, about.html, services.html, why-choose-us.html, contact.html, privacy-policy.html, terms.html, 404.html
services/        one page per service
blog/            knowledge-centre articles
assets/
  css/style.css      brand theme + custom components (loads after Bootstrap)
  js/main.js         scroll effects, blog filter, smooth anchors
  js/forms.js        enquiry form (validation + WhatsApp / Formspree)
  vendor/bootstrap/  Bootstrap CSS + JS (local copy, no CDN)
  images/            logos, founders, photos
sitemap.xml, robots.txt, vercel.json
```

## Preview locally
```
python3 -m http.server 8080
```
then open http://localhost:8080

## Deploy
Push to GitHub; Vercel serves the repository root as-is (Framework Preset: **Other**, no build command, no output directory). See DEPLOYMENT.md.
