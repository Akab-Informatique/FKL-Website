// Builds the static site: content/content.json + content/photos/ + src/  ->  site/
const fs = require('fs');
const path = require('path');

const root = __dirname;
const out = path.join(root, 'site');
const photoDir = path.join(root, 'content', 'photos');

// Every text from content.json is escaped before it reaches the page.
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const escapeAll = v => typeof v === 'string' ? esc(v)
  : Array.isArray(v) ? v.map(escapeAll)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, escapeAll(x)])) : v;
const lines = v => v.replace(/\r?\n/g, '<br>');
// Wording that differs between the computer and phone boards of the design.
const both = (desktop, mobile) => mobile && mobile !== desktop ? `<span class="d-only">${desktop}</span><span class="m-only">${mobile}</span>` : desktop;

function build() {
const raw = JSON.parse(fs.readFileSync(path.join(root, 'content', 'content.json'), 'utf8'));
const c = escapeAll(raw);
const e = c.entreprise;
const tel = 'tel:+1' + e.telephone.replace(/\D/g, '').slice(-10);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets', 'photos'), { recursive: true });
for (const f of ['styles.css', 'main.js', 'placeholder.svg', 'favicon.svg']) {
  fs.copyFileSync(path.join(root, 'src', f), path.join(out, 'assets', f));
}
fs.writeFileSync(path.join(out, 'assets', 'config.js'), 'window.FKL_CONFIG = ' + JSON.stringify({
  phone: raw.entreprise.telephone,
  endpoints: { soumission: raw.formulaires.adresseSoumission, emploi: raw.formulaires.adresseEmploi },
}) + ';\n');

// A slot without its own photo borrows one uploaded for the same design reference.
const byRef = new Map();
(function collect(v) {
  if (!v || typeof v !== 'object') return;
  if (v.photo && v.ref) byRef.set(v.ref, v.photo);
  Object.values(v).forEach(collect);
})(raw);
const missing = new Set();
const all = new Set();
function src(slot) {
  const name = path.basename(slot.photo || byRef.get(slot.ref) || '');
  all.add(slot.ref || name);
  if (name && fs.existsSync(path.join(photoDir, name))) {
    fs.copyFileSync(path.join(photoDir, name), path.join(out, 'assets', 'photos', name));
    return 'assets/photos/' + name;
  }
  missing.add(slot.ref || name);
  return 'assets/placeholder.svg';
}

const arrow = '<svg class="arrow" width="32" height="12" viewBox="0 0 32 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M0 6h31"/><path d="M26 1l5 5-5 5"/></svg>';
const phoneIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const star = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
const logo = '<svg class="logo-mark" viewBox="0 0 1130 525" fill="currentColor" aria-hidden="true"><rect width="130" height="525"/><rect width="470" height="115"/><rect x="130" y="190" width="130" height="115"/><rect x="330" width="140" height="420"/><polygon points="465,175 610,0 745,0 745,45 595,215 745,425 600,425 500,320 465,345"/><rect x="740" width="165" height="425"/><rect x="740" y="325" width="390" height="100"/><text x="160" y="522" font-family="Oswald, \'Arial Narrow\', sans-serif" font-weight="500" font-size="96" textLength="970" lengthAdjust="spacing">CONSTRUCTIONS</text></svg>';
const reviewUrl = e.lienAvis.startsWith('https://') ? e.lienAvis : '#';

function header(page) {
  const link = (href, label, cls = 'nav-link') =>
    `<a class="${cls}" href="${href}"${href === page ? ' aria-current="page"' : ''}>${label}</a>`;
  const brand = `<a class="brand" href="index.html" aria-label="FKL Constructions – accueil">${logo}<span class="brand-rule"></span></a>`;
  const menuLink = (href, label) => `<a href="${href}"${href === page ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<a class="skip" href="#contenu">Aller au contenu</a>
<header class="site-header">
  <button type="button" class="icon-btn menu-open" aria-label="Ouvrir le menu" aria-haspopup="dialog"><svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M0 1h20M0 7h20M0 13h20"/></svg></button>
  <nav class="nav-left" aria-label="Principale">${link('a-propos.html', 'À propos')}${link('realisations.html', 'Réalisations')}${link('emplois.html', 'Emplois')}</nav>
  ${brand}
  <nav class="nav-right" aria-label="Contact">${link('soumission.html', 'Contact')}<a class="nav-link phone" href="${tel}">${e.telephone}</a>${link('soumission.html', 'Soumission', 'nav-btn')}</nav>
  <a class="icon-btn call" href="${tel}" aria-label="Appeler FKL au ${e.telephone}">${phoneIcon}</a>
</header>
<dialog class="menu" aria-label="Menu">
  <div class="menu-top">${logo}<button type="button" class="icon-btn menu-close" aria-label="Fermer le menu"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 1l14 14M15 1L1 15"/></svg></button></div>
  <nav>${menuLink('index.html', 'Accueil')}${menuLink('realisations.html', 'Réalisations')}${menuLink('soumission.html', 'Soumission')}${menuLink('emplois.html', 'Emplois')}${menuLink('a-propos.html', 'À propos')}</nav>
  <div class="menu-actions">
    <a class="btn btn-light" href="soumission.html">Demander une soumission${arrow}</a>
    <a class="btn btn-ghost" href="${tel}">${phoneIcon}${e.telephone}</a>
    <span>${e.heures}</span>
  </div>
</dialog>`;
}

// rbq: 'both' | 'toit' | 'rev' | 'tabs' (follows the selected division)
function footer(rbq) {
  const licence = {
    both: `<li>RBQ toiture ${e.rbqToiture}</li><li>RBQ revêtement ${e.rbqRevetement}</li>`,
    tabs: `<li data-when="toit">RBQ ${e.rbqToiture}</li><li data-when="rev" hidden>RBQ ${e.rbqRevetement}</li>`,
  }[rbq];
  return `<footer class="site-footer"><ul>
  <li>${e.region}</li><li>${e.association}</li>
  <li><a href="${reviewUrl}" target="_blank" rel="noopener">${e.noteGoogle} ★ sur Google · Laisser un avis</a></li>
  ${licence}
</ul></footer>`;
}

function page(file, { title, description, body, rbq = 'both', cls = '' }) {
  fs.writeFileSync(path.join(out, file), `<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&amp;family=Manrope:wght@400;500;600&amp;family=Oswald:wght@500&amp;display=swap">
<link rel="stylesheet" href="assets/styles.css">
<script src="assets/config.js" defer></script>
<script src="assets/main.js" defer></script>
</head>
<body class="${cls}">
${header(file)}
<main id="contenu">
${body}
</main>
${footer(rbq)}
</body>
</html>
`);
}

const bg = (id, position, attrs = '') =>
  `<img class="hero-bg" src="${src(id)}" alt="" style="object-position:${position}"${attrs}>`;

const tabs = (subToit, subRev) => `<div class="tabs" role="tablist" aria-label="Division">
<button type="button" role="tab" id="tab-toit" data-tab="toit" aria-selected="true"><span>Couvertures métalliques</span><small>${subToit}</small></button>
<button type="button" role="tab" id="tab-rev" data-tab="rev" aria-selected="false"><span>Revêtements extérieurs</span><small>${subRev}</small></button>
</div>`;

/* ---------- Accueil ---------- */
const a = c.accueil;
const door = (cls, href, num, d, pos) => `<a class="door ${cls}" href="${href}">
  <img class="hero-bg" src="${src(d.image)}" alt="" style="object-position:${pos}">
  <span class="door-num">${num}</span>
  ${d.surtitre ? `<span class="eyebrow">${d.surtitre}</span>` : ''}
  <span class="door-title">${lines(d.titre)}</span>
  <span class="door-text">${d.texte}</span>
  <span class="enter">Entrer${arrow}</span>
</a>`;

page('index.html', {
  title: a.titreOnglet,
  description: a.description,
  cls: 'home',
  body: `<h1 class="sr-only">FKL Constructions – couvertures métalliques et revêtements extérieurs</h1>
<div class="split">
${door('toit', 'realisations.html', 'I', a.toiture, '60% center')}
${door('rev', 'realisations.html#revetements', 'II', a.revetement, 'center 58%')}
<span class="or" aria-hidden="true">ou</span>
</div>`,
});

/* ---------- Réalisations ---------- */
function gallery(list) {
  const rows = [];
  let row = [], sum = 0;
  for (const item of list) {
    const span = [3, 4, 8, 12].includes(Number(item.taille)) ? Number(item.taille) : 4;
    if (sum + span > 12) { rows.push(row); row = []; sum = 0; }
    row.push({ ...item, span });
    sum += span;
  }
  if (row.length) rows.push(row);
  let n = 0; // phone board: every third photo takes the full width
  return rows.map(r => `<div class="g-row${r.some(i => i.span >= 8) ? ' tall' : ''}">${r.map(i =>
    `<figure class="g-item s${i.span}${n++ % 3 ? '' : ' wide'}"><img src="${src(i)}" alt="${i.description}" loading="lazy" decoding="async"></figure>`).join('')}</div>`).join('\n');
}

const r = c.realisations;
page('realisations.html', {
  title: r.titreOnglet,
  description: r.description,
  rbq: 'tabs',
  body: `<section class="hero hero-tabs">
  ${bg(r.imageToiture, 'center 62%', ' data-when="toit"')}
  ${bg(r.imageRevetement, 'center 45%', ' data-when="rev" hidden')}
  <div class="hero-copy">
    <span class="eyebrow">Réalisations</span>
    <h1>${r.titre}</h1>
    <p data-when="toit">${both(r.texteToiture, r.texteToitureMobile)}</p>
    <p data-when="rev" hidden>${r.texteRevetement}</p>
  </div>
  ${tabs(both(r.photosToiture.length + ' réalisations', r.photosToiture.length + ' projets'), both(r.photosRevetement.length + ' réalisations', r.photosRevetement.length + ' projets'))}
</section>
<section class="gallery" role="tabpanel" aria-labelledby="tab-toit" data-when="toit">${gallery(r.photosToiture)}</section>
<section class="gallery" role="tabpanel" aria-labelledby="tab-rev" data-when="rev" hidden>${gallery(r.photosRevetement)}</section>
<section class="cta light">
  <span class="eyebrow">Votre projet</span>
  <h2>${r.appel}</h2>
  <a class="btn btn-dark" href="soumission.html">Demander une soumission${arrow}</a>
</section>`,
});

/* ---------- Form helpers ---------- */
const req = '<span class="req">*</span>';
const input = (name, label, { type = 'text', required = false, ac = '', ph = '', extra = '' } = {}) =>
  `<label class="field"><span>${label}${required ? ' ' + req : ''}</span><input type="${type}" name="${name}"${required ? ' required' : ''}${ac ? ` autocomplete="${ac}"` : ''}${ph ? ` placeholder="${ph}"` : ''} ${extra || 'maxlength="200"'}></label>`;
const select = (name, label, options, required = false, mark = required) =>
  `<label class="field"><span>${label}${mark ? ' ' + req : ''}</span><select name="${name}"${required ? ' required' : ''}><option value="">Choisir…</option>${options.map(o => `<option>${o}</option>`).join('')}</select></label>`;
const choices = (name, legend, options, { type = 'radio', required = false, cols = 3, hint = '' } = {}) =>
  `<fieldset><legend>${legend}${required ? ' ' + req : ''}</legend>${hint ? `<span class="hint">${hint}</span>` : ''}<div class="choices c${cols}">${options.map(o =>
    `<label><input type="${type}" name="${name}" value="${o}"${required ? ' required' : ''}>${o}</label>`).join('')}</div></fieldset>`;
const contactFields = `<div class="two">${input('prenom', 'Prénom', { required: true, ac: 'given-name' })}${input('nom', 'Nom', { required: true, ac: 'family-name' })}</div>
<div class="two">${input('courriel', 'Courriel', { type: 'email', required: true, ac: 'email' })}${input('telephone', 'Téléphone', { type: 'tel', required: true, ac: 'tel', ph: '450-000-0000' })}</div>`;
const honeypot = '<div class="hp" aria-hidden="true"><label>Ne pas remplir<input type="text" name="site_web" tabindex="-1" autocomplete="off"></label></div>';
const consent = text => `<label class="consent"><input type="checkbox" name="consentement" value="oui" required><span>${text} ${req}</span></label>`;
const submit = label => `<p class="form-status" role="alert" hidden></p>
<div class="form-foot"><span class="hint">${req} Champs obligatoires</span><button type="submit" class="btn btn-accent">${label}${arrow}</button></div>`;
const success = (title, text, again) => `<div class="success" hidden tabindex="-1">
  <span class="check"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
  <h2>${title}</h2><p>${text}</p><button type="button" class="text-btn again">${again}</button>
</div>`;
const step = (n, title, content) => `<div class="step"><div class="step-head"><span>${n}</span><h2>${title}</h2></div>${content}</div>`;

/* ---------- Soumission ---------- */
const s = c.soumission;
const floors = ['1', '1 ½', '2', '3 et plus'];
const quoteForm = `<form class="fkl-form" data-form="soumission" enctype="multipart/form-data">
<input type="hidden" name="division" value="Toiture">
${honeypot}
${step('01', 'Vos coordonnées', contactFields + choices('contact', 'Comment préférez-vous être joint ?', ['Téléphone', 'Courriel', 'Texto']))}
${step('02', 'Lieu des travaux', input('adresse', 'Adresse des travaux', { required: true, ac: 'street-address' })
  + `<div class="two">${input('ville', 'Ville', { required: true, ac: 'address-level2' })}${input('cp', 'Code postal', { required: true, ac: 'postal-code', ph: 'J0X 0X0', extra: 'maxlength="7" pattern="[A-Za-z]\\d[A-Za-z][ \\-]?\\d[A-Za-z]\\d" title="Code postal canadien, ex. : J6E 1A1"' })}</div>`
  + choices('propriete', 'Type de propriété', ['Résidence', 'Chalet', 'Commercial', 'Agricole'], { required: true, cols: 4 })
  + choices('nature', 'Nature du projet', ['Construction neuve', 'Remplacement', 'Rénovation / agrandissement'], { required: true }))}
${step('03', 'Votre projet', `<fieldset class="division" data-when="toit">
${select('toit_actuel', 'Toiture actuelle', ['Aucune (construction neuve)', 'Bardeau d’asphalte', 'Tôle / métal', 'Membrane (toit plat)', 'Bardeau de cèdre', 'Autre'], true)}
${choices('profile', 'Profilé souhaité', ['Tôle à joints debout', 'Tôle à vis dissimulées', 'Bardeau d’acier', 'À déterminer ensemble'], { required: true, cols: 2 })}
<div class="two">${input('superficie', 'Superficie approximative du toit (pi²)', { type: 'number', ph: 'Ex. : 2 400', extra: 'min="0" max="1000000"' })}${select('etages', 'Nombre d’étages', floors)}</div>
${choices('pente', 'Pente du toit', ['Faible', 'Moyenne', 'Abrupte', 'Je ne sais pas'], { cols: 4 })}
${choices('elements', 'Éléments à prévoir', ['Lucarnes', 'Puits de lumière', 'Cheminée', 'Gouttières', 'Arrêts de neige', 'Soffites et fascias'], { type: 'checkbox', hint: 'Cochez tout ce qui s’applique.' })}
${input('couleur', 'Couleur ou fini souhaité', { ph: 'Ex. : noir mat, gris charbon, à déterminer' })}
</fieldset>
<fieldset class="division" data-when="rev" hidden disabled>
${select('rev_actuel', 'Revêtement actuel', ['Aucun (construction neuve)', 'Vinyle', 'Bois', 'Aluminium', 'Brique ou pierre', 'Autre'], true)}
${choices('materiau', 'Matériau souhaité', ['Revêtement métallique', 'Fibrociment', 'Bois d’ingénierie', 'Bois naturel', 'À déterminer ensemble'], { required: true })}
${choices('pose', 'Sens de pose', ['Horizontale', 'Verticale', 'Mixte', 'À déterminer'], { cols: 4 })}
${choices('surfaces', 'Surfaces visées', ['Toutes les façades', 'Certains murs seulement', 'Pignons', 'Soffites et fascias', 'Moulures de portes et fenêtres', 'Autre'], { type: 'checkbox', hint: 'Cochez tout ce qui s’applique.' })}
<div class="two">${input('superficie_murs', 'Superficie approximative des murs (pi²)', { type: 'number', ph: 'Ex. : 1 800', extra: 'min="0" max="1000000"' })}${select('etages_rev', 'Nombre d’étages', floors)}</div>
${choices('retrait', 'Retrait de l’ancien revêtement requis ?', ['Oui', 'Non', 'Je ne sais pas'])}
${input('couleur_rev', 'Couleur ou fini souhaité', { ph: 'Ex. : cèdre naturel, noir, gris' })}
</fieldset>`)}
${step('04', 'Échéancier et budget', `<div class="two">${select('echeancier', 'Quand souhaitez-vous réaliser les travaux ?', ['Dès que possible', 'D’ici 3 mois', 'Dans 3 à 6 mois', 'Dans plus de 6 mois', 'Je planifie pour l’an prochain'], true, false)}${select('budget', 'Budget envisagé', ['Moins de 25 000 $', '25 000 $ à 50 000 $', '50 000 $ à 100 000 $', 'Plus de 100 000 $', 'Je préfère en discuter'])}</div>`)}
${step('05', 'Détails et photos', `<label class="field"><span>Décrivez votre projet</span><textarea name="description" rows="6" maxlength="5000" placeholder="Ce que vous avez en tête, contraintes particulières, style recherché, plans d’architecte disponibles…"></textarea></label>
<label class="field"><span>Photos ou plans (facultatif)</span><span class="hint">Photos de la maison actuelle, plans ou inspirations. Formats JPG, PNG ou PDF.</span><input type="file" name="fichiers" multiple accept=".jpg,.jpeg,.png,.pdf" data-max-files="10" data-max-mb="20"></label>
${select('source', 'Comment avez-vous entendu parler de nous ?', ['Recommandation', 'Pancarte sur un chantier', 'Google', 'Facebook ou Instagram', 'Entrepreneur ou architecte', 'Autre'])}`)}
<div class="step">
${consent('J’accepte que FKL Constructions utilise ces renseignements pour communiquer avec moi au sujet de ma demande.')}
${submit('Envoyer ma demande')}
</div>
</form>
${success('Merci, votre demande est envoyée.', `Un membre de notre équipe prendra connaissance de votre projet et communiquera avec vous pour la suite. Pour toute question d’ici là : ${e.telephone}.`, 'Faire une autre demande')}`;

page('soumission.html', {
  cls: 'quote',
  title: s.titreOnglet,
  description: s.description,
  rbq: 'tabs',
  body: `<section class="hero hero-tabs">
  ${bg(s.imageToiture, 'center 18%', ' data-when="toit"')}
  ${bg(s.imageRevetement, 'center 45%', ' data-when="rev" hidden')}
  <div class="hero-copy">
    <span class="eyebrow">${s.surtitre}</span>
    <h1>${s.titre}</h1>
    <p data-when="toit">${s.texteToiture}</p>
    <p data-when="rev" hidden>${s.texteRevetement}</p>
  </div>
  ${tabs('Toiture', 'Façade')}
</section>
<section class="light form-section"><div class="narrow form-wrap">${quoteForm}</div></section>
<section class="info">
  <div><span class="eyebrow">Vous préférez parler à quelqu’un ?</span><a href="${tel}">${e.telephone}</a></div>
  <div><span class="eyebrow">Heures d’ouverture</span><p>${e.heures}</p></div>
  <div><span class="eyebrow">Territoire</span><p>${e.territoire}</p></div>
</section>`,
});

/* ---------- Emplois ---------- */
const j = c.emplois;
const num = i => String(i + 1).padStart(2, '0');
const value = (card, i) => `<div class="value"><span class="num">${num(i)}</span><h3>${card.titre}</h3><p>${card.texte}</p></div>`;
const job = p => `<article class="card"><span class="eyebrow accent">${p.division}</span><h3>${p.titre}</h3><strong>${p.niveau}</strong><p>${p.texte}</p><a class="text-btn" href="#postuler" data-poste="${p.titre}">Postuler${arrow}</a></article>`;

page('emplois.html', {
  title: j.titreOnglet,
  description: j.description,
  body: `<section class="hero">
  ${bg(j.image, 'center 40%')}
  <div class="hero-copy">
    <span class="eyebrow m-only">Emplois</span>
    <h1>${lines(j.titre)}</h1>
    <p>${j.texte}</p>
    <a class="btn btn-light" href="#postuler">Postuler maintenant${arrow}</a>
  </div>
</section>
<section class="band">
  <div class="band-head"><div><span class="eyebrow m-only">Pourquoi FKL ?</span><h2>${both('Pourquoi FKL ?', j.titrePourquoiMobile)}</h2></div><p>${both(j.introPourquoi, j.introPourquoiMobile)}</p></div>
  <div class="grid4">${j.raisons.map(value).join('')}</div>
</section>
<section class="band light">
  <div><span class="eyebrow accent">Postes offerts</span><h2>On embauche</h2></div>
  <div class="grid3">${j.postes.map(job).join('')}</div>
</section>
<section class="band light apply" id="postuler">
  <div class="apply-intro">
    <span class="eyebrow accent">Candidature</span>
    <h2>Postuler</h2>
    <p>${j.introCandidature}</p>
    <div class="call-block"><span class="eyebrow">Tu préfères appeler ?</span><a href="${tel}">${e.telephone}</a><span>${e.heures}</span></div>
  </div>
  <div class="form-wrap">
  <form class="fkl-form" data-form="emploi" enctype="multipart/form-data">
    ${honeypot}
    ${contactFields}
    <div class="two">${select('poste', 'Poste recherché', [...j.postes.map(p => p.titre), 'Candidature spontanée'], true)}${select('statut', 'Ton statut à la CCQ', ['Compagnon', 'Apprenti – 1re période', 'Apprenti – 2e période', 'Apprenti – 3e période', 'Pas encore de carte (je veux commencer)'], true)}</div>
    <div class="two">${input('metier', 'Métier (si tu as une carte)', { ph: 'Ex. : ferblantier, charpentier-menuisier' })}${input('experience', 'Années d’expérience', { type: 'number', ph: 'Ex. : 3', extra: 'min="0" max="60"' })}</div>
    ${choices('asp', 'As-tu ton ASP Construction ?', ['Oui', 'Non', 'En cours'])}
    ${choices('permis', 'As-tu un permis de conduire valide ?', ['Oui', 'Non'], { cols: 2 })}
    <label class="field"><span>Ton CV (facultatif)</span><span class="hint">PDF, Word ou une photo de ton CV.</span><input type="file" name="cv" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" data-max-files="1" data-max-mb="10"></label>
    <label class="field"><span>Parle-nous de toi</span><textarea name="message" rows="5" maxlength="5000" placeholder="Ton expérience, tes disponibilités, ce que tu recherches…"></textarea></label>
    ${consent('J’accepte que FKL Constructions utilise ces renseignements pour traiter ma candidature.')}
    ${submit('Envoyer ma candidature')}
  </form>
  ${success('Merci, ta candidature est envoyée.', `On regarde ça et on te revient rapidement. Tu peux aussi nous appeler au ${e.telephone}.`, 'Envoyer une autre candidature')}
  </div>
</section>`,
});

/* ---------- À propos ---------- */
const p = c.aPropos;
const year = (h, i) => `<div class="value${i ? '' : ' first'}"><span class="year">${h.annee}</span><strong>${h.titre}</strong><p>${h.texte}</p></div>`;
const person = x => `<article class="person"><img src="${src(x.image)}" alt="${x.description}" loading="lazy" style="object-position:${x.cadrage}"><span class="eyebrow accent">${x.role}</span><h3>${x.nom}</h3><strong>${x.entreprise}</strong><p>${x.texte}</p></article>`;
const stars = `<div class="stars" role="img" aria-label="5 étoiles sur 5">${star.repeat(5)}</div>`;
const review = v => `<figure class="card review">${stars}<blockquote>« ${v.texte} »</blockquote><figcaption><strong>${v.nom}</strong><span class="eyebrow">Avis Google · ${v.division}</span></figcaption></figure>`;
const stat = x => `<div><span>${x.valeur}</span><small>${both(x.libelle, x.libelleMobile)}</small></div>`;

page('a-propos.html', {
  title: p.titreOnglet,
  description: p.description,
  body: `<section class="hero">
  ${bg(p.image, 'center 45%')}
  <div class="hero-copy">
    <span class="eyebrow">À propos</span>
    <h1>${lines(p.titre)}</h1>
    <p>${p.texte}</p>
  </div>
</section>
<section class="band">
  <div class="band-head"><div><span class="eyebrow m-only">Depuis 2018</span><h2>Notre histoire</h2></div><p>${p.introHistoire}</p></div>
  <div class="grid4">${p.histoire.map(year).join('')}</div>
</section>
<section class="band light">
  <div class="band-head"><div><span class="eyebrow accent">L’équipe de direction</span><h2>Un duo dynamique</h2></div><p>${p.introEquipe}</p></div>
  <div class="people">${p.personnes.map(person).join('')}</div>
</section>
<section class="stats light">${p.chiffres.map(stat).join('')}${stat({ valeur: e.noteGoogle + ' ★', libelle: e.nombreAvis + ' avis Google' })}</section>
<section class="band">
  <div><span class="eyebrow m-only">Ce qui nous distingue</span><h2>Nos engagements</h2></div>
  <div class="grid3 plain">${p.engagements.map(value).join('')}</div>
</section>
<section class="band light reviews">
  <div class="score">
    <span class="eyebrow accent">Avis de nos clients</span>
    <div class="rating"><span class="big">${e.noteGoogle}</span><span>sur 5<span class="m-only"> · ${e.nombreAvis} avis Google</span></span></div>
    ${stars}
    <span class="d-only">Basé sur ${e.nombreAvis} avis Google</span>
    <p>On a travaillé chez vous ? Votre avis aide d’autres propriétaires à nous faire confiance, et ça prend moins d’une minute.</p>
    <a class="btn btn-dark" href="${reviewUrl}" target="_blank" rel="noopener">Laisser un avis Google${arrow}</a>
  </div>
  <div class="grid3">${p.avis.map(review).join('')}</div>
</section>
<section class="team">
  <img src="${src(p.espritImage)}" alt="${p.espritDescription}" loading="lazy">
  <div>
    <span class="eyebrow">Esprit d’équipe</span>
    <h2>${p.espritTitre}</h2>
    <p>${p.espritTexte}</p>
    <div class="links"><a class="text-btn" href="emplois.html">Joindre l’équipe${arrow}</a><a class="text-btn" href="soumission.html">Demander une soumission${arrow}</a></div>
  </div>
</section>`,
});

return { total: all.size, missing: missing.size };
}

module.exports = build;
if (require.main === module) {
  const { total, missing } = build();
  console.log(`Built site/ : ${total - missing}/${total} photos, ${missing} placeholders`);
}
