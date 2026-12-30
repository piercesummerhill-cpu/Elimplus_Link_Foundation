# ElimuPlus-Link Foundation website

A multi-page static website for ELIMUPLUS-LINK FOUNDATION (ELF), structured around the Foundation's Final Website Content and Structural Amendments brief.

## Main pages

- `index.html` — Home
- `about/index.html` — About Us, organisational story drawn from the supplied profile, vision/mission, guiding principles, core objectives, approach, and Meet Our Founder
- `images/jumanne-tungu.jpg` — optimised founder portrait
- `leadership-governance/index.html` — dedicated Leadership & Governance page
- `programs/index.html` — the five programme areas and the proposed Green Schools, Sustainable Communities Initiative
- `projects/index.html` — ongoing, completed and proposed projects
- `partnerships/index.html` — partnership information and enquiry form
- `news/index.html` — News & Updates
- `resources/index.html` — Resources, Publications and Institutional Documents
- `contact/index.html` — official contact details and contact enquiry form
- `support/index.html` — Support Our Mission; no unverified payment details or donation links

The older `our-approach/` and `impact/` paths redirect to the relevant sections of the new structure so old links do not lead to outdated standalone content.

## Preview locally

From the repository root, run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Hosting

The intended hosting platform is Cloudflare Pages. This is a static HTML/CSS website with no build step and the repository root is the publish directory. Connect this existing repository rather than creating a second repository. The hosting account, domain, DNS, email, and any future CMS should remain under ELF's control.

ELF content approval has been confirmed by the project owner following direct review with the Foundation. Keep production DNS unchanged until live technical QA and the Cloudflare production configuration have been verified and the pull request is approved for release.

## Automated browser QA

The `Browser QA` GitHub Actions workflow runs Playwright with Chromium against the local static site and the deployed `elf-brief-alignment` Cloudflare Pages preview. It checks all ten primary pages at 1440px, 768px, 390px and 320px widths; horizontal overflow; image loading and alt attributes; the responsive homepage hero; scroll-reveal sections; mobile and desktop navigation; dropdowns; project filters; form validation and email-client hand-off; the skip link; and reduced-motion behaviour. It captures representative desktop and mobile screenshots as workflow artifacts retained for 14 days.

## Production DNS audit findings

A read-only DNS/TLS audit was added to the browser QA workflow. The canonical `elimpluslinkfoundation.org` zone resolves through Cloudflare nameservers and Cloudflare edge addresses, and the current public website responds over HTTPS. Its current page content matches the existing `main` branch.

The organisation profile and current site list `info@elimupluslinkfoundation.com`. However, the read-only Verisign RDAP query returned HTTP 404 and public DNS queries for the `.com` domain returned `NXDOMAIN` for NS, SOA, A/AAAA, MX, TXT and CAA, including the DMARC name. The canonical `.org` website domain has Cloudflare DNS and a Google site-verification TXT record, but no MX or SPF TXT record; the DMARC name and common DKIM selectors queried also returned `NXDOMAIN`. Neither domain is currently verified as a mail-enabled domain. Treat the published email address as unverified and not deliverable until ELF supplies a correct, registered email domain with mail routing. Do not guess a replacement or alter website/email DNS records without confirmation. The website's `mailto:` forms only open an email client; they do not send or store submissions.

The Cloudflare Pages dashboard settings are not available in this environment. The public site matching `main` suggests that branch currently supplies production content, but the Pages production-branch setting and custom-domain attachment must still be checked in the account.

## Forms: current limitation

The partnership and contact forms currently prepare a message in the visitor's own email application using a `mailto:` link. They do not transmit, store, or process submissions on the website. A server-backed form can be implemented with Cloudflare Pages Functions, but email delivery, credentials, data handling and a privacy notice must be configured and approved before launch.

## Donations

No live donation processor, bank details, payment accounts, or donation links are included. Add official donation options only after the Foundation has verified and approved its payment channels, receiving account, accounting process, donor privacy disclosures, and any applicable legal or tax wording.

## Content and institutional safeguards

- Do not invent Board members, photographs, profiles, achievements, statistics, partners, funding information, or project results.
- The Board of Directors is described as not yet constituted.
- The functional areas are described as proposed, not fully staffed departments.
- The Green Schools, Sustainable Communities Initiative is explicitly labelled proposed.
- Projects are separated into ongoing, completed and proposed categories; no unverified projects are represented as active or completed.
- The founder portrait supplied for the site is stored at `images/jumanne-tungu.jpg` and displayed on the About page.
- Institutional documents are placeholders until approved current files are supplied.
- Social media links are not added because verified official URLs were not included in the brief.

## Content management

This repository currently serves a static website through Cloudflare Pages. There is no authenticated content-management system or administrator dashboard configured. Updates to news, publications, project information and page content currently require editing the relevant HTML file and committing the change to GitHub. This does not yet satisfy the brief's requirement for an easy authorised-administrator publishing interface. A CMS and access-control approach must be selected and configured before launch.

Shared appearance, responsive layouts and motion design are in `styles.css`. The visual system includes overlapping editorial sections, staggered kinetic headlines, scroll-triggered section reveals, subtle scroll-linked parallax, layered project cards, and restrained hover and entrance transitions. `site.js` handles those effects alongside the accessible navigation, project filters, current-year display and email-client form fallback. All motion is disabled or reduced when the visitor requests reduced motion. Update `sitemap.xml` when public page URLs change.

## Before launch

1. Confirm the exact registered name and registration number against the current registration certificate.
2. Confirm official contact details, domain, email and any official social media URLs.
3. Supply and approve the founder's professional photograph.
4. Supply approved institutional documents and any verified project profiles, reports or news.
5. Choose and configure a genuine form backend, plus a privacy notice, before treating website forms as live submissions.
6. Select and configure an authenticated CMS for authorised ELF administrators.
7. Test every page, link, form, keyboard interaction and mobile layout.
8. Confirm Cloudflare Pages custom-domain, SSL, backup and security settings; disconnect the unnecessary separate Workers build integration.
9. Complete live visual, interaction and accessibility testing; verify the Cloudflare production project and custom domain; then merge only after technical approval.
