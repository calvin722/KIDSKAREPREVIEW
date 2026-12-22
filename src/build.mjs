// Static site builder for the KidsKare draft. No dependencies: `node src/build.mjs`.
// Writes dist/ (production: pretty URLs like /roswell/, ready to upload to Hostinger public_html)
// and preview/ (relative links ending in index.html, for opening files locally or in a preview).
import { mkdirSync, writeFileSync, copyFileSync, rmSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brand, locations, stages, services, faqs, dentistPhotos } from './data.mjs';
import { promoBand, smileTeaser, smilePage, techTeaser, techPage, careersPage } from './extra.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tel = p => 'tel:+1' + p.replace(/\D/g, '');
const initials = n => n.replace(/^(Dr\.\s*)/, '').split(/[\s,]+/).filter(w => /^[A-Z]/.test(w) && !/^(DDS|DMD)$/.test(w)).slice(0, 2).map(w => w[0]).join('');

function build(mode) {
  const out = join(ROOT, mode === 'prod' ? 'dist' : mode);
  rmSync(out, { recursive: true, force: true });
  let depth = 0;
  // u('roswell/') -> '/roswell/' in prod, '../roswell/index.html' in preview
  const u = (p = '') => {
    const [path, hash] = p.split('#');
    const h = hash ? '#' + hash : '';
    if (mode === 'prod') return '/' + path + h;
    return '../'.repeat(depth) + path + 'index.html' + h;
  };
  const asset = f => mode === 'prod' ? '/' + f : '../'.repeat(depth) + f;

  const img = (f, alt, cls = '') => `<img src="${asset('img/' + f)}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} loading="lazy">`;
  const face = d => dentistPhotos[d] ? `<div class="face">${img(dentistPhotos[d], d)}</div>` : `<div class="face">${initials(d)}</div>`;
  const logo = (href, sub, foot) => `<a class="logo${foot ? ' foot' : ''}" href="${href}"><img src="${asset('img/logo.png')}" alt="KidsKare P.C." width="407" height="195"><span>${sub}</span></a>`;
  const h = { img, u, esc, asset };
  const bookBtn = (L, cls = 'btn primary') => L.booking.url
    ? `<a class="${cls}" href="${esc(L.booking.url)}" rel="noopener">Book online</a>`
    : `<a class="${cls}" href="${tel(L.phone)}" title="Online booking link not connected yet">Book: ${L.phone}</a>`;

  const map = (on) => {
    const P = (lon, lat) => [((lon + 109.25) * 83).toFixed(1), ((37.2 - lat) * 100).toFixed(1)];
    const poly = [[-109.05, 37], [-103, 37], [-103.04, 32], [-106.62, 32], [-106.53, 31.78], [-108.21, 31.78], [-108.21, 31.33], [-109.05, 31.33]].map(p => P(...p).join(',')).join(' ');
    const lab = { 'las-cruces': [-14, 4, 'end'], anthony: [-14, 14, 'end'], alamogordo: [14, 5, 'start'], roswell: [14, 5, 'start'], carlsbad: [0, 30, 'middle'], hobbs: [-14, -10, 'end'], clovis: [-14, 5, 'end'], farmington: [14, 5, 'start'] };
    const pins = locations.map(L => {
      const [x, y] = P(L.lon, L.lat); const [dx, dy, a] = lab[L.slug];
      return `<a href="${u(L.slug + '/')}" class="${L.slug === on ? 'on' : ''}" aria-label="KidsKare ${L.city} office"><circle class="halo" cx="${x}" cy="${y}" r="26" fill="transparent"/><circle class="pin" cx="${x}" cy="${y}" r="${L.slug === on ? 12 : 9}"/><text x="${+x + dx}" y="${+y + dy}" text-anchor="${a}">${L.city}</text></a>`;
    }).join('');
    return `<svg class="map" viewBox="0 0 540 600" role="img" aria-label="Map of New Mexico showing the eight KidsKare offices"><polygon class="state" points="${poly}"/>${pins}</svg>`;
  };

  const hoursTable = L => `<table class="hours" data-hours>${L.hours.map((h, i) => `<tr data-day="${i}"><td>${DAYS[i]}</td><td${h[1] ? '' : ' class="closed"'}>${h[1] ? `${h[1]} to ${h[2]}` : 'Closed'}</td></tr>`).join('')}</table>${L.hoursConfirm ? '<p class="note"><span class="tbd">Hours copied from the current site; office to confirm.</span></p>' : ''}`;
  const shortHours = L => { const open = L.hours.filter(h => h[1]); const d = i => DAYS[L.hours.indexOf(open[i])].slice(0, 3); return open.length ? `${d(0)} to ${d(open.length - 1)}` : ''; };

  const officeCard = L => `<article class="office" data-office="${L.slug}"><a class="thumb" href="${u(L.slug + '/')}" tabindex="-1" aria-hidden="true">${img('office-' + L.slug + '.jpg', '')}</a><span class="tag">${L.city}, NM</span><h3><a href="${u(L.slug + '/')}">KidsKare ${L.city}</a></h3><div class="addr">${esc(L.street)}<br>${L.city}, NM ${L.zip}</div><a class="ph" href="${tel(L.phone)}">${L.phone}</a><div class="addr">${shortHours(L)}</div><div class="row"><a class="btn primary" href="${u(L.slug + '/')}">Visit office</a><a class="btn ghost" href="https://maps.google.com/?q=${encodeURIComponent(`KidsKare ${L.street} ${L.city} NM ${L.zip}`)}" rel="noopener">Directions</a></div></article>`;

  const switcher = cur => `<label class="switch"><select data-switch aria-label="Choose your KidsKare location"><option value="${u('locations/')}">Locations</option>${locations.map(L => `<option value="${u(L.slug + '/')}"${L.slug === cur ? ' selected' : ''}>${L.city}</option>`).join('')}</select></label>`;

  function page({ path, title, desc, body, L, active, schema }) {
    depth = path ? path.split('/').filter(Boolean).length : 0;
    const top = L
      ? `<div class="topbar"><div class="wrap"><span>KidsKare ${L.city} · ${esc(L.street)}, ${L.city}, NM ${L.zip}</span><span>Call <a href="${tel(L.phone)}">${L.phone}</a></span></div></div>`
      : `<div class="topbar"><div class="wrap"><span>Family dentistry in 8 New Mexico communities. Medicaid welcome.</span><a href="${u('locations/')}">Find your office</a></div></div>`;
    const base = L ? L.slug + '/' : '';
    const nav = [['Home', L ? base : ''], ['About', 'about/'], ['Services', 'services/'], ['Smile Center', 'smile-center/'], ['Lab & Tech', 'technology/'], ['Insurance', 'insurance/'], ['Locations', 'locations/'], ['Contact', 'contact/']];
    const links = nav.map(([n, p]) => `<a href="${u(p)}"${active === n ? ' aria-current="page"' : ''}>${n}</a>`).join('');
    const cta = L ? bookBtn(L, 'btn primary book-top') : `<a class="btn primary book-top" href="${u('locations/')}">Book a visit</a>`;
    const mbar = L ? `<div class="mbar">${bookBtn(L)}<a class="btn ghost" href="${tel(L.phone)}">Call</a></div>` : `<div class="mbar"><a class="btn primary" href="${u('locations/')}">Book a visit</a><a class="btn ghost" href="${u('locations/')}">Find office</a></div>`;
    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="claude:viewport-fit-sides" content="cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${brand.domain}/${path}">
<meta name="robots" content="noindex, nofollow"><!-- staging: remove at launch -->
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${asset('styles.css')}">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ''}
</head><body${L ? ` data-office="${L.slug}"` : ''}>
<div class="draft">Draft preview · dotted underlines need client input</div>
${top}
<header class="nav"><div class="wrap">${logo(u(L ? base : ''), 'Family Dentistry' + (L ? ' · ' + L.city : ''))}<nav class="links" id="mainnav" aria-label="Main">${links}</nav>${switcher(L?.slug)}<button class="menu-btn" type="button" data-menu aria-expanded="false" aria-controls="mainnav"><span aria-hidden="true"></span>Menu</button>${cta}</div></header>
<main>${body()}</main>
<footer class="band"><div class="wrap"><div class="cols">
<div>${logo(u(''), 'Family Dentistry since ' + brand.since, true)}<p style="margin-top:14px">Dental care for kids, teens, adults and seniors in eight New Mexico communities.</p></div>
<div><h3>Offices</h3><ul>${locations.map(x => `<li><a href="${u(x.slug + '/')}">${x.city}</a> · <a href="${tel(x.phone)}">${x.phone}</a></li>`).join('')}</ul></div>
<div><h3>Patients</h3><ul><li><a href="${u('insurance/')}">Insurance and Medicaid</a></li><li><a href="${brand.financingUrl}" rel="noopener">Financing with Cherry</a></li><li><span class="tbd">Patient portal (link needed)</span></li><li><span class="tbd">New patient forms (link needed)</span></li><li><a href="${u('services/')}">Services</a></li></ul></div>
<div><h3>KidsKare P.C.</h3><ul><li>${esc(brand.corporate.address)}</li><li><a href="${tel(brand.corporate.phone)}">${brand.corporate.phone}</a></li><li><a href="${u('about/')}">About us</a></li><li><a href="${u('contact/')}">Contact</a></li><li><a href="${u('careers/')}">Careers</a></li><li><a href="${brand.facebook}" rel="noopener">Facebook</a></li></ul></div>
</div><div class="legal"><span>© 2026 KidsKare P.C. All rights reserved.</span><span>Website by Cactus Branch LLC</span></div></div></footer>
${mbar}
<script src="${asset('site.js')}" defer></script>
</body></html>`;
    const file = join(out, path, 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    const frag = mode === 'artifact' && !path;
    writeFileSync(file, frag ? html.replace(/^<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport"[^>]*>\n/, '').replace('</head><body>', '').replace('</body></html>', '').replace(/<title>[^<]*<\/title>/, '<title>KidsKare Site Preview</title>') : html);
  }

  const faqBlock = list => list.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  const stagesBlock = () => `<div class="stages">${stages.map(s => `<div class="stage">${img('s-gen-' + ({ kids: 'children', teens: 'teen', adults: 'adult', seniors: 'senior' })[s.key] + '.jpg', '')}<div class="age">${s.ages}</div><h3>${s.name}</h3><ul>${s.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  const labBlock = () => `<div class="split wide-r"><div><h2>Our own dental lab, under the same roof as our dentists</h2><p class="lede">KidsKare runs its own dental laboratory. Our technicians make crowns, appliances and other restorations and work directly with our dentists, which means fewer outside hand-offs and faster turnarounds for patients.</p><a class="btn ghost" href="${u('technology/')}">See our lab and technology</a></div><div class="gallery">${img('lab-team.jpg', 'KidsKare Lab technicians in the lab', 'big')}${img('lab-design.jpg', 'Technician designing a restoration on screen')}${img('lab-mill.jpg', 'Milling equipment in the KidsKare Lab')}${img('lab-room.jpg', 'KidsKare Lab workstations')}</div></div>`;

  // HOME
  page({
    path: '', active: 'Home',
    title: 'KidsKare P.C. | Family Dentistry in New Mexico',
    desc: 'KidsKare P.C. offers family dentistry for kids, teens, adults and seniors at 8 New Mexico offices. Medicaid accepted. Find your nearest office.',
    schema: { '@context': 'https://schema.org', '@type': 'Organization', '@id': brand.domain + '/#org', name: brand.name, url: brand.domain + '/', telephone: brand.corporate.phone, foundingDate: String(brand.since), subOrganization: locations.map(L => ({ '@id': `${brand.domain}/${L.slug}/#office` })) },
    body: () => `<section class="band"><div class="wrap hero"><div>
<div class="kicker" data-mine-banner>Eight offices across New Mexico</div>
<h1>Family dentistry for every smile in your house</h1>
<p class="lede">KidsKare started in 1999 caring for New Mexico’s kids. Today our dentists see the whole family, from a first tooth to a first denture, at eight hometown offices. Medicaid welcome.</p>
<div class="actions"><a class="btn primary" href="#offices">Find your office</a><a class="btn ghost" href="${u('insurance/')}">Insurance and Medicaid</a></div>
<div class="stats"><div><b>Since 1999</b><span>Caring for NM families</span></div><div><b>8 offices</b><span>From Farmington to Anthony</span></div><div><b>All ages</b><span>Kids, teens, adults, seniors</span></div></div>
</div><figure class="shot">${img('o-hero-family.jpg', 'Three generations of a family smiling together outdoors')}</figure></div></section>
<section class="band mapband"><div class="wrap mapsec"><div class="mapbox">${map(null)}</div><div><h2>Eight hometown offices across New Mexico</h2><p class="lede">Pick your town on the map or in the list to see that office’s dentists, hours and phone number.</p><ul class="towns">${locations.map(L => `<li><a href="${u(L.slug + '/')}">${L.city}</a></li>`).join('')}</ul></div></div></section>
${promoBand(h)}
<section class="band sand"><div class="wrap"><h2>One dental home for the whole family</h2><p class="lede">Book the kids’ cleanings and your own checkup at the same office, often on the same afternoon.</p>${stagesBlock()}<div class="actions"><a class="btn ghost" href="${u('services/')}">All services</a></div></div></section>
${smileTeaser(h)}
<section class="band sand" id="offices"><div class="wrap"><h2>Find your KidsKare office</h2><p class="lede">Each office has its own team, hours and phone line. Pick yours to see its dentists and book.</p><div class="offices">${locations.map(officeCard).join('')}</div></div></section>
${techTeaser(h)}
<section class="band"><div class="wrap">${labBlock()}</div></section>
<section class="band sand medi"><div class="wrap split"><div><h2>Medicaid and most insurance accepted</h2><p class="lede">We accept New Mexico Medicaid (Turquoise Care) and most private dental plans. No insurance? Ask about self-pay discounts and financing.</p><div class="actions"><a class="btn primary" href="${u('insurance/')}">Insurance details</a><a class="btn ghost" href="${brand.financingUrl}" rel="noopener">Apply for financing</a></div></div><ul class="check"><li>Front desk checks your coverage before your visit</li><li>Bilingual staff in our offices</li><li>Self-pay discounts</li><li>Monthly payments through Cherry</li></ul></div></section>
<section class="band"><div class="wrap split"><div><h2>Patient reviews</h2><p class="lede">Each office page will show live Google reviews for that office only.</p><p class="note"><span class="tbd">Review feed to be connected (Advanced package). No reviews are shown until it is live.</span></p></div><div><h2>Questions families ask</h2>${faqBlock(faqs)}</div></div></section>`,
  });

  // LOCATIONS
  page({
    path: 'locations/', active: 'Locations',
    title: 'Our 8 Offices | KidsKare P.C. Family Dentistry',
    desc: 'Find a KidsKare P.C. family dental office in Las Cruces, Roswell, Alamogordo, Anthony, Carlsbad, Hobbs, Clovis or Farmington, NM.',
    body: () => `<section class="band"><div class="wrap hero"><div><h1>Eight offices, one family dental team</h1><p class="lede">Choose the office closest to home. Your choice is remembered on this device, and you can switch any time from the menu.</p></div><div>${map(null)}</div></div></section>
<section class="band sand"><div class="wrap"><div class="offices" style="margin-top:0">${locations.map(officeCard).join('')}</div></div></section>`,
  });

  // ABOUT
  page({
    path: 'about/', active: 'About',
    title: 'About KidsKare P.C. | Family Dentistry Since 1999',
    desc: 'KidsKare P.C. has cared for New Mexico families since 1999. Learn how we grew from a Las Cruces children’s practice to 8 family dental offices.',
    body: () => `<section class="band"><div class="wrap split wide-r"><div><div class="kicker">About KidsKare</div><h1>We grew up with our patients</h1><p class="lede">KidsKare opened in Las Cruces in 1999 as a dental practice for children. Many of those kids are parents now, and they asked us to keep caring for them too. So we did.</p></div><figure class="shot">${img('stock-family.jpg', 'A family brushing their teeth together')}<figcaption><span class="tbd">Stock photo from the current site. Swap for a real KidsKare team or patient-family photo.</span></figcaption></figure></div></section>
<section class="band sand"><div class="wrap split"><div><h2>Bringing dentistry closer to home</h2><p>Soon after opening, we saw that many families in rural New Mexico weren’t skipping the dentist because of cost or insurance. They were skipping it because the nearest office was hours away.</p><p>In 2000 and 2001 we opened offices in Alamogordo, Anthony, Carlsbad, Clovis, Farmington, Hobbs and Roswell to close that gap. Today all eight offices offer the same standard of care, with local teams who know their communities.</p></div><div><h2>Same name, the whole family</h2><p>The name says Kids, and children are still at the heart of what we do. But our dentists treat patients of every age: cleanings and fillings for parents, crowns and root canals for adults, dentures and gum care for grandparents.</p><p class="note"><span class="tbd">Naming and tagline still open with the client (keep “KidsKare P.C.”, add “Family Dentistry”, or rebrand).</span></p></div></div></section>
<section class="band deep"><div class="wrap"><h2 style="max-width:22ch">“Provide the best dental care to all of our patients all of the time.”</h2><p class="lede">Our philosophy, unchanged since 1999. We want to be your family’s dental adviser for life, from baby teeth to wisdom teeth to dentures.</p></div></section>
<section class="band"><div class="wrap"><h2>Our dentists</h2><p class="lede">Every office has its own dentists. Full bios and photos are on each office page.</p><div class="team">${locations.flatMap(L => L.dentists.map(d => `<div class="doc">${face(d)}<div><b>${esc(d)}</b><span><a href="${u(L.slug + '/')}">${L.city}</a></span></div></div>`)).join('')}</div><p class="note" style="margin-top:16px"><span class="tbd">Dentists and photos copied from the current site. Missing headshots, credentials and the current roster needed.</span></p></div></section>
<section class="band sand"><div class="wrap">${labBlock()}</div></section>`,
  });

  // SERVICES
  page({
    path: 'services/', active: 'Services',
    title: 'Dental Services for All Ages | KidsKare P.C.',
    desc: 'Preventive, restorative, cosmetic, children’s and emergency dentistry for the whole family at KidsKare P.C. offices across New Mexico.',
    body: () => `<section class="band"><div class="wrap"><div class="kicker">Services</div><h1>Complete dental care, from first tooth to dentures</h1><p class="lede">Everything below is offered by KidsKare dentists. Some treatments are available at select offices, so call yours to check.</p>${stagesBlock()}</div></section>
<section class="band sand"><div class="wrap"><h2>What we do</h2><div class="svc">${services.map(s => `<article><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><ul>${s.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></article>`).join('')}</div></div></section>
<section class="band" id="technology"><div class="wrap">${labBlock()}<div class="svc" style="margin-top:40px">${['Imaging', 'Treatment', 'Comfort'].map(t => `<article><h3>${t} technology</h3><p class="note"><span class="tbd">Equipment names, models and photos needed from the client before this is written. We won’t publish equipment claims until KidsKare confirms them.</span></p></article>`).join('')}</div></div></section>`,
  });

  // INSURANCE
  page({
    path: 'insurance/', active: 'Insurance',
    title: 'Medicaid, Insurance and Financing | KidsKare P.C.',
    desc: 'KidsKare P.C. accepts New Mexico Medicaid (Turquoise Care) and most dental insurance, with self-pay discounts and financing through Cherry.',
    body: () => `<section class="band"><div class="wrap"><div class="kicker">Insurance and payment</div><h1>Medicaid welcome, for kids and adults</h1><p class="lede">Most KidsKare patients use New Mexico Medicaid. Our front desk staff know the program well and will help you get approved and into your appointment without hassle.</p>
<div class="plans"><div class="plan lead"><h3>New Mexico Medicaid</h3><p>We accept Turquoise Care (formerly Centennial Care) for children and adults. Bring your Medicaid card to every visit.</p><p class="note" style="color:#fff"><span class="tbd" style="text-decoration-color:#fff">Client to confirm: which Turquoise Care plans each office is in-network with, and adult coverage.</span></p></div>
<div class="plan"><h3>Private dental insurance</h3><p>We take most PPO dental plans. Call your office with your plan name and member ID and we’ll check your benefits.</p><p class="note"><span class="tbd">Accepted plan list needed.</span></p></div>
<div class="plan"><h3>Self-pay</h3><p>No insurance? We offer discounts for patients who pay for their own care. Ask about pricing when you book.</p></div>
<div class="plan"><h3>Financing with Cherry</h3><p>Spread the cost of treatment into monthly payments. Applying takes a few minutes.</p><a class="btn primary" href="${brand.financingUrl}" rel="noopener">Apply with Cherry</a></div></div></div></section>
<section class="band sand"><div class="wrap split"><div><h2>What to bring to your first visit</h2><ul class="check"><li>Photo ID</li><li>Medicaid or insurance card</li><li>List of medications</li><li>For children: a parent or legal guardian</li><li>New patient forms, if completed online <span class="tbd">(secure form link needed)</span></li></ul></div><div><h2>Common questions</h2>${faqBlock(faqs.slice(1, 3))}</div></div></section>`,
  });

  // CONTACT
  // CAREERS
  page({
    path: 'careers/', active: 'Careers',
    title: 'Careers at KidsKare P.C. | Dental Jobs in New Mexico',
    desc: 'Join the KidsKare P.C. team. Openings for dentists, hygienists and dental staff at our eight New Mexico family dental offices.',
    body: () => careersPage(h),
  });

  page({
    path: 'contact/', active: 'Contact',
    title: 'Contact KidsKare P.C. | 8 New Mexico Offices',
    desc: 'Call your local KidsKare P.C. office or send a general question. Phone numbers and addresses for all 8 New Mexico offices.',
    body: () => `<section class="band"><div class="wrap split wide-r"><div><div class="kicker">Contact</div><h1>The fastest way to reach us is your office’s phone</h1><p class="lede">To book, change or cancel an appointment, call your office directly. For general questions, use the form.</p>
<form data-contact><label>Your name<input id="c-name" name="name" autocomplete="name" required></label><label>Email or phone<input id="c-reach" name="reach" required></label><label>Office<select id="c-office" name="office">${locations.map(L => `<option>${L.city}</option>`).join('')}</select></label><label>Question<textarea id="c-msg" name="message" rows="4" required></textarea></label><p class="note">Please don’t include health details or insurance numbers here. This form is for general questions only.</p><button class="btn primary" type="submit">Send question</button><div class="ok-msg" data-ok hidden>Draft only: this form isn’t connected yet, so nothing was sent.</div></form></div>
<div><div class="offices" style="margin-top:0;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${locations.map(officeCard).join('')}</div></div></div></section>`,
  });

  page({ path: 'smile-center/', active: 'Smile Center', title: 'Smile Center: Dental Health Tips by Age | KidsKare P.C.', desc: 'Dental care tips for babies, toddlers, kids, teens and adults from KidsKare P.C. Family Dentistry in New Mexico.', body: () => smilePage(h) });
  page({ path: 'technology/', active: 'Lab & Tech', title: 'Dental Lab and Technology | KidsKare P.C.', desc: 'KidsKare P.C. runs its own dental lab with 3D digital scanning and same-day crowns at select New Mexico offices.', body: () => techPage(h, locations) });

  // LOCATION HOMEPAGES
  for (const L of locations) {
    const others = locations.filter(x => x !== L);
    const plural = L.dentists.length > 1;
    const schema = {
      '@context': 'https://schema.org', '@type': 'Dentist', '@id': `${brand.domain}/${L.slug}/#office`,
      name: `KidsKare P.C. ${L.city}`, url: `${brand.domain}/${L.slug}/`, telephone: '+1-' + L.phone,
      address: { '@type': 'PostalAddress', streetAddress: L.street, addressLocality: L.city, addressRegion: 'NM', postalCode: L.zip, addressCountry: 'US' },
      geo: { '@type': 'GeoCoordinates', latitude: L.lat, longitude: L.lon },
      openingHoursSpecification: L.hours.map((h, i) => h[1] && ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS[i], opens: h[1], closes: h[2] })).filter(Boolean),
      parentOrganization: { '@id': brand.domain + '/#org' }, areaServed: [L.city, ...L.nearby],
    };
    page({
      path: L.slug + '/', L, active: 'Home', schema,
      title: `KidsKare P.C. ${L.city}, NM | Family Dentistry`,
      desc: `Visit KidsKare P.C. in ${L.city}, NM. Family dental care for kids, teens, adults and seniors. Medicaid accepted. Call ${L.phone} or book online.`,
      body: () => `<section class="band"><div class="wrap hero"><div>
<div class="kicker">KidsKare P.C. · ${esc(L.street)}</div>
<h1 class="cityhead"><span class="city">${L.city}</span><span class="sub">Family Dentistry in ${L.city}, New Mexico</span></h1>
<p class="lede">${esc(L.intro)} We see kids, teens, adults and seniors, and we welcome Medicaid.</p>
<div class="actions">${bookBtn(L)}<a class="btn ghost" href="${tel(L.phone)}">Call ${L.phone}</a></div>
<div class="stats"><div><b>All ages</b><span>Kids to seniors</span></div><div><b>Medicaid</b><span>Turquoise Care accepted</span></div><div><b>Since 1999</b><span>Part of KidsKare P.C.</span></div></div>
</div><figure class="shot tall">${img('office-' + L.slug + '.jpg', `The KidsKare ${L.city} office at ${L.street}`)}</figure></div></section>
<section class="band sand"><div class="wrap split"><div><h2>Your neighborhood dental office</h2><p>Families come to KidsKare ${L.city} from ${L.nearby.slice(0, -1).join(', ')} and ${L.nearby.at(-1)}. Our ${L.city} team handles everything from a child’s first cleaning to a grandparent’s new partial, so the whole family can keep one dental home.</p><p class="note"><span class="tbd">Draft copy. Client to add a few local details: years open here, staff who’ve been here longest, community involvement, parking.</span></p></div><div><h2>Patient reviews</h2><p>Google reviews for the ${L.city} office will appear here, pulled live from this office’s Google Business Profile.</p><p class="note"><span class="tbd">Review feed not connected yet.</span></p></div></div></section>
${promoBand(h, L)}
<section class="band"><div class="wrap"><h2>Care for every age in ${L.city}</h2>${stagesBlock()}<div class="actions"><a class="btn ghost" href="${u('services/')}">All services</a></div><p class="note" style="margin-top:12px"><span class="tbd">Client to confirm which services are offered at the ${L.city} office.</span></p></div></section>
${techTeaser(h, L)}
<section class="band"><div class="wrap"><h2>Meet your ${L.city} dentist${plural ? 's' : ''}</h2><div class="team">${L.dentists.map(d => `<div class="doc">${face(d)}<div><b>${esc(d)}</b><span>KidsKare ${L.city}</span></div></div>`).join('')}</div><p class="note" style="margin-top:14px"><span class="tbd">Roster and photos copied from the current site. Client to confirm, and send any missing headshots and short bios.</span></p></div></section>
<section class="band deep"><div class="wrap split"><div><h2>Medicaid and insurance</h2><p class="lede">We accept New Mexico Medicaid (Turquoise Care) and most private dental plans. No insurance? Ask about self-pay discounts or monthly payments through Cherry.</p><div class="actions"><a class="btn primary" href="${u('insurance/')}">Insurance details</a></div></div><div><h2>New patients</h2><ul class="check"><li>Call ${L.phone} or book online</li><li>Bring photo ID and your Medicaid or insurance card</li><li>Children need a parent or legal guardian</li><li>Arrive 15 minutes early to fill out forms</li></ul></div></div></section>
<section class="band"><div class="wrap split"><div><h2>Visit KidsKare ${L.city}</h2><p style="font-size:19px"><b>${esc(L.street)}<br>${L.city}, NM ${L.zip}</b></p><p><a class="ph" style="font-size:22px;font-weight:800" href="${tel(L.phone)}">${L.phone}</a></p><div class="actions" style="margin-top:0">${bookBtn(L)}<a class="btn ghost" href="https://maps.google.com/?q=${encodeURIComponent(`KidsKare ${L.street} ${L.city} NM ${L.zip}`)}" rel="noopener">Get directions</a></div><div style="margin-top:28px">${map(L.slug)}</div></div><div><h2>Office hours</h2>${hoursTable(L)}<h2 style="margin-top:36px">${L.city} FAQ</h2>${faqBlock(faqs.slice(0, 4))}</div></div></section>
<section class="band sand"><div class="wrap"><h2>Looking for another office?</h2><div class="offices">${others.slice(0, 3).map(officeCard).join('')}</div><div class="actions"><a class="btn ghost" href="${u('locations/')}">All 8 offices</a></div></div></section>`,
    });
  }

  copyFileSync(join(ROOT, 'src/styles.css'), join(out, 'styles.css'));
  copyFileSync(join(ROOT, 'src/site.js'), join(out, 'site.js'));
  cpSync(join(ROOT, 'src/img'), join(out, 'img'), { recursive: true });
  if (mode === 'prod') {
    writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n# staging: replace at launch with Allow and the sitemap line\n');
    const urls = ['', 'locations/', 'about/', 'services/', 'smile-center/', 'technology/', 'insurance/', 'careers/', 'contact/', ...locations.map(L => L.slug + '/')];
    writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(p => `  <url><loc>${brand.domain}/${p}</loc></url>`).join('\n')}\n</urlset>\n`);
    // Apache (Hostinger) 301s from the old WordPress location URLs
    writeFileSync(join(out, '.htaccess'), `# 301 redirects from the old site\nRewriteEngine On\n${locations.map(L => `Redirect 301 ${L.oldUrl} /${L.slug}/`).join('\n')}\nRedirect 301 /about-us/ /about/\nRedirect 301 /meet-our-dentists/ /about/\nRedirect 301 /kidskare-lab/ /technology/\n`);
  }
}

build('prod');
build('preview');
build('artifact');
console.log('Built dist/, preview/ and artifact/');
