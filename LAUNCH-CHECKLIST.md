# Launch Checklist: Placeholders and Items to Confirm

Nothing here was invented. Where information was missing, the site uses a clearly marked placeholder (yellow dashed style) or leaves the item out. Confirm each item before going live.

## Must confirm or provide
- [ ] **Domain**: rebuild with `SITE_URL=https://www.yourdomain.com node src/build.js` (currently `example.com`).
- [x] **Founder qualifications**: G Manikanta, Semi-qualified Chartered Accountant (CA Finalist); T Harikrishna, Semi-qualified Cost and Management Accountant (CMA Finalist). Added.
- [ ] **Founder profiles**: draft bios are in `src/config.js` → `founders[].bio`. They use only the qualifications given; ask each founder to read and approve theirs (and add any focus areas or experience they want mentioned).
- [x] **Founder photos**: added (`assets/images/founders/`). Harikrishna's is a phone photo of a printed passport photo (420 px); a direct digital copy would look sharper.
- [ ] **Stock photos (optional)**: the service, home and blog photos are free Pexels stock images (see `assets/images/photos/CREDITS.txt`). Replace them with your own office or work photos when you have them.
- [ ] **WhatsApp number**: +91 63056 39455 is set as primary, as you asked. Confirm it is a WhatsApp-enabled number.
- [ ] **Office address and pincode**: only "Bengaluru, Karnataka" is shown. Add `streetAddress` and `postalCode` in `src/config.js` when available.
- [ ] **Google Maps embed**: placeholder on the Contact page.
- [ ] **Commitments in copy**: "Scope agreed upfront" and "fees agreed before work begins" describe a way of working. Confirm you are happy to commit to these.
- [ ] **Mail configuration** on Hostinger (DEPLOYMENT.md §4), then send a live test enquiry.

## Should review
- [ ] **Privacy Policy and Terms**: starting templates with a "review before launch" notice. Have them reviewed, then remove the notice block in `src/build.js` (`legalPage` → `placeholder-box`).
- [ ] **Scope statements**: the site says MH FinEdge is not a firm of practising CAs and does not do statutory or tax audits or certifications reserved for licensed practitioners. Keep this accurate if your team's status changes.
- [ ] **Service list**: remove anything you don't want to offer. Payroll processing is phrased as "tell us your needs" rather than promised.
- [ ] **Blog articles**: written as general explainers with no rates, thresholds or due dates. They mention the new labour codes and the DPDP Act in general terms. Re-review articles periodically and update the date (`date:` in `src/content/blog.js`).
- [ ] **Social profiles**: add URLs in `src/config.js` → `social` to show the footer icons.
- [ ] **Business hours**: not shown, because none were provided.

## Deliberately not included
- Testimonials, reviews, client logos, client counts, success rates and years of experience. Add them only when real and verifiable (with client permission).
- ICAI registration, membership numbers or other credentials.
- "Guaranteed" rankings or outcomes.
