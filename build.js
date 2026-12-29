// Builds the static site: src/ + design/photos/  ->  site/
const fs = require('fs');
const path = require('path');
const { roofing, siding, portraits } = require('./src/photos');

const root = __dirname;
const out = path.join(root, 'site');
const photoDir = path.join(root, 'design', 'photos');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets', 'photos'), { recursive: true });
for (const f of ['styles.css', 'main.js', 'config.js', 'placeholder.svg', 'favicon.svg']) {
  fs.copyFileSync(path.join(root, 'src', f), path.join(out, 'assets', f));
}

// A photo is matched by its design id at the start of the file name.
const files = fs.existsSync(photoDir) ? fs.readdirSync(photoDir).filter(f => /\.(jpe?g|png|webp|avif)$/i.test(f)) : [];
const used = new Map();
const missing = new Set();
function src(id) {
  if (!used.has(id)) {
    const file = files.find(f => f.startsWith(id));
    if (file) {
      const name = id + path.extname(file).toLowerCase();
      fs.copyFileSync(path.join(photoDir, file), path.join(out, 'assets', 'photos', name));
      used.set(id, 'assets/photos/' + name);
    } else {
      missing.add(id);
      used.set(id, 'assets/placeholder.svg');
    }
  }
  return used.get(id);
}

const arrow = '<svg class="arrow" width="32" height="12" viewBox="0 0 32 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M0 6h31"/><path d="M26 1l5 5-5 5"/></svg>';
const phoneIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const star = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
const logo = '<svg class="logo-mark" viewBox="0 0 1130 525" fill="currentColor" aria-hidden="true"><rect width="130" height="525"/><rect width="470" height="115"/><rect x="130" y="190" width="130" height="115"/><rect x="330" width="140" height="420"/><polygon points="465,175 610,0 745,0 745,45 595,215 745,425 600,425 500,320 465,345"/><rect x="740" width="165" height="425"/><rect x="740" y="325" width="390" height="100"/><text x="160" y="522" font-family="Oswald, \'Arial Narrow\', sans-serif" font-weight="500" font-size="96" textLength="970" lengthAdjust="spacing">CONSTRUCTIONS</text></svg>';
const reviewUrl = 'https://www.google.com/maps/place/Constructions+Fkl/@45.8571034,-73.5891191,17z/data=!4m6!3m5!1s0x4cc8c3e430015555:0xed0f3c52f931ada8!8m2!3d45.8571034!4d-73.5891191';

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
  <nav class="nav-right" aria-label="Contact">${link('soumission.html', 'Contact')}<a class="nav-link phone" href="tel:+14507606649">450-760-6649</a>${link('soumission.html', 'Soumission', 'nav-btn')}</nav>
  <a class="icon-btn call" href="tel:+14507606649" aria-label="Appeler FKL au 450-760-6649">${phoneIcon}</a>
</header>
<dialog class="menu" aria-label="Menu">
  <div class="menu-top">${logo}<button type="button" class="icon-btn menu-close" aria-label="Fermer le menu"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 1l14 14M15 1L1 15"/></svg></button></div>
  <nav>${menuLink('index.html', 'Accueil')}${menuLink('realisations.html', 'Réalisations')}${menuLink('soumission.html', 'Soumission')}${menuLink('emplois.html', 'Emplois')}${menuLink('a-propos.html', 'À propos')}</nav>
  <div class="menu-actions">
    <a class="btn btn-light" href="soumission.html">Demander une soumission${arrow}</a>
    <a class="btn btn-ghost" href="tel:+14507606649">${phoneIcon}450-760-6649</a>
    <span>Lundi au vendredi, 7 h à 17 h</span>
  </div>
</dialog>`;
}

// rbq: 'both' | 'toit' | 'rev' | 'tabs' (follows the selected division)
function footer(rbq) {
  const licence = {
    both: '<li>RBQ toiture 5844-1288-01</li><li>RBQ revêtement 5787-3614-01</li>',
    tabs: '<li data-when="toit">RBQ 5844-1288-01</li><li data-when="rev" hidden>RBQ 5787-3614-01</li>',
  }[rbq];
  return `<footer class="site-footer"><ul>
  <li>Joliette et Lanaudière</li><li>Membre APCHQ</li>
  <li><a href="${reviewUrl}" target="_blank" rel="noopener">5,0 ★ sur Google · Laisser un avis</a></li>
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
const door = (cls, href, num, title, text, id, pos) => `<a class="door ${cls}" href="${href}">
  <img class="hero-bg" src="${src(id)}" alt="" style="object-position:${pos}">
  <span class="door-num">${num}</span>
  ${cls === 'toit' ? '<span class="eyebrow">Division Prestige</span>' : ''}
  <span class="door-title">${title}</span>
  <span class="door-text">${text}</span>
  <span class="enter">Entrer${arrow}</span>
</a>`;

page('index.html', {
  title: 'FKL Constructions – Couvertures métalliques et revêtements extérieurs',
  description: 'Toitures métalliques et revêtements extérieurs à Joliette et dans Lanaudière. Membre APCHQ. 450-760-6649.',
  cls: 'home',
  body: `<h1 class="sr-only">FKL Constructions – couvertures métalliques et revêtements extérieurs</h1>
<div class="split">
${door('toit', 'realisations.html', 'I', 'Couvertures<br>métalliques', 'Tôle à joints debout, tôle à vis dissimulées et bardeau d’acier, posés avec précision.', '11f7aae76c05f93cda257c20419b26ef', '60% center')}
${door('rev', 'realisations.html#revetements', 'II', 'Revêtements<br>extérieurs', 'Métal, fibrociment et bois d’ingénierie pour des façades résidentielles et commerciales d’exception.', '90a7a7fb3d98479f18c9710dbf504cd3', 'center 58%')}
<span class="or" aria-hidden="true">ou</span>
</div>`,
});

/* ---------- Réalisations ---------- */
function gallery(list) {
  const rows = [];
  let row = [], sum = 0;
  for (const item of list) {
    row.push(item);
    sum += item[0];
    if (sum >= 12) { rows.push(row); row = []; sum = 0; }
  }
  if (row.length) rows.push(row);
  return rows.map(r => `<div class="g-row${r.some(i => i[0] >= 8) ? ' tall' : ''}">${r.map(([span, id, alt]) =>
    `<figure class="s${span}"><img src="${src(id)}" alt="${alt}" loading="lazy" decoding="async"></figure>`).join('')}</div>`).join('\n');
}

page('realisations.html', {
  title: 'Nos réalisations – FKL Constructions',
  description: 'Toitures métalliques et revêtements extérieurs réalisés par FKL Constructions dans Lanaudière et les environs.',
  rbq: 'tabs',
  body: `<section class="hero hero-tabs">
  ${bg('b76beedb29993c04305dcd9cf644684d', 'center 62%', ' data-when="toit"')}
  ${bg('e0193e797ef7349030abe6232dc62066', 'center 45%', ' data-when="rev" hidden')}
  <div class="hero-copy">
    <span class="eyebrow">Réalisations</span>
    <h1>Nos réalisations</h1>
    <p data-when="toit">Tôle à joints debout, tôle à vis dissimulées et bardeau d’acier : des toitures résidentielles et commerciales partout dans Lanaudière et les environs.</p>
    <p data-when="rev" hidden>Casernes, bibliothèques, immeubles à logements et bâtiments industriels : métal, aluminium, Canexel et fibrociment.</p>
  </div>
  ${tabs(roofing.length + ' réalisations', siding.length + ' réalisations')}
</section>
<section class="gallery" role="tabpanel" aria-labelledby="tab-toit" data-when="toit">${gallery(roofing)}</section>
<section class="gallery" role="tabpanel" aria-labelledby="tab-rev" data-when="rev" hidden>${gallery(siding)}</section>
<section class="cta light">
  <span class="eyebrow">Votre projet</span>
  <h2>Et si la prochaine, c’était la vôtre ?</h2>
  <a class="btn btn-dark" href="soumission.html">Demander une soumission${arrow}</a>
</section>`,
});

/* ---------- Form helpers ---------- */
const req = '<span class="req">*</span>';
const input = (name, label, { type = 'text', required = false, ac = '', ph = '', extra = '' } = {}) =>
  `<label class="field"><span>${label}${required ? ' ' + req : ''}</span><input type="${type}" name="${name}"${required ? ' required' : ''}${ac ? ` autocomplete="${ac}"` : ''}${ph ? ` placeholder="${ph}"` : ''} ${extra || 'maxlength="200"'}></label>`;
const select = (name, label, options, required = false) =>
  `<label class="field"><span>${label}${required ? ' ' + req : ''}</span><select name="${name}"${required ? ' required' : ''}><option value="">Choisir…</option>${options.map(o => `<option>${o}</option>`).join('')}</select></label>`;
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
${step('04', 'Échéancier et budget', `<div class="two">${select('echeancier', 'Quand souhaitez-vous réaliser les travaux ?', ['Dès que possible', 'D’ici 3 mois', 'Dans 3 à 6 mois', 'Dans plus de 6 mois', 'Je planifie pour l’an prochain'], true)}${select('budget', 'Budget envisagé', ['Moins de 25 000 $', '25 000 $ à 50 000 $', '50 000 $ à 100 000 $', 'Plus de 100 000 $', 'Je préfère en discuter'])}</div>`)}
${step('05', 'Détails et photos', `<label class="field"><span>Décrivez votre projet</span><textarea name="description" rows="6" maxlength="5000" placeholder="Ce que vous avez en tête, contraintes particulières, style recherché, plans d’architecte disponibles…"></textarea></label>
<label class="field"><span>Photos ou plans (facultatif)</span><span class="hint">Photos de la maison actuelle, plans ou inspirations. JPG, PNG ou PDF, 10 fichiers et 20 Mo au total.</span><input type="file" name="fichiers" multiple accept=".jpg,.jpeg,.png,.pdf" data-max-files="10" data-max-mb="20"></label>
${select('source', 'Comment avez-vous entendu parler de nous ?', ['Recommandation', 'Pancarte sur un chantier', 'Google', 'Facebook ou Instagram', 'Entrepreneur ou architecte', 'Autre'])}`)}
<div class="step">
${consent('J’accepte que FKL Constructions utilise ces renseignements pour communiquer avec moi au sujet de ma demande.')}
${submit('Envoyer ma demande')}
</div>
</form>
${success('Merci, votre demande est envoyée.', 'Un membre de notre équipe prendra connaissance de votre projet et communiquera avec vous pour la suite. Pour toute question d’ici là : 450-760-6649.', 'Faire une autre demande')}`;

page('soumission.html', {
  title: 'Demande de soumission – FKL Constructions',
  description: 'Soumission gratuite et sans engagement pour votre toiture métallique ou votre revêtement extérieur.',
  rbq: 'tabs',
  body: `<section class="hero hero-tabs">
  ${bg('61fc3f5fa5628b7f176035c4a3c26876', 'center 18%', ' data-when="toit"')}
  ${bg('90a7a7fb3d98479f18c9710dbf504cd3', 'center 45%', ' data-when="rev" hidden')}
  <div class="hero-copy">
    <span class="eyebrow">Soumission gratuite et sans engagement</span>
    <h1>Demande de soumission</h1>
    <p data-when="toit">Toiture neuve ou remplacement : tôle à joints debout, tôle à vis dissimulées ou bardeau d’acier.</p>
    <p data-when="rev" hidden>Façades résidentielles et commerciales : métal, fibrociment et bois d’ingénierie.</p>
  </div>
  ${tabs('Toiture', 'Façade')}
</section>
<section class="light form-section"><div class="narrow form-wrap">${quoteForm}</div></section>
<section class="info">
  <div><span class="eyebrow">Vous préférez parler à quelqu’un ?</span><a href="tel:+14507606649">450-760-6649</a></div>
  <div><span class="eyebrow">Heures d’ouverture</span><p>Lundi au vendredi, 7 h à 17 h</p></div>
  <div><span class="eyebrow">Territoire</span><p>100 km autour de Joliette</p></div>
</section>`,
});

/* ---------- Emplois ---------- */
const value = (n, title, text) => `<div class="value"><span class="num">${n}</span><h3>${title}</h3><p>${text}</p></div>`;
const job = (division, title, level, text) => `<article class="card"><span class="eyebrow accent">${division}</span><h3>${title}</h3><strong>${level}</strong><p>${text}</p><a class="text-btn" href="#postuler" data-poste="${title}">Postuler${arrow}</a></article>`;

page('emplois.html', {
  title: 'Emplois – FKL Constructions',
  description: 'FKL embauche : ferblantiers-couvreurs, poseurs de revêtement extérieur et manœuvres dans Lanaudière.',
  body: `<section class="hero">
  ${bg('4afce28def5a03679fd1b1f6371a4cf1', 'center 40%')}
  <div class="hero-copy">
    <h1>Bâtis ta carrière<br>avec FKL</h1>
    <p>T’es tanné de travailler pour une compagnie qui a pas à cœur ton développement et ton confort ? On cherche des gens fiers de leur travail, en toiture comme en revêtement.</p>
    <a class="btn btn-light" href="#postuler">Postuler maintenant${arrow}</a>
  </div>
</section>
<section class="band">
  <div class="band-head"><h2>Pourquoi FKL ?</h2><p>Une entreprise en croissance qui mise sur la qualité, et qui sait que la qualité commence par l’équipe.</p></div>
  <div class="grid4">
  ${value('01', 'Convention Commercial &amp; Plus', 'Nos équipes de revêtement travaillent sous la nouvelle convention Commercial &amp; Plus.')}
  ${value('02', 'Des chantiers dont on est fiers', 'Toitures résidentielles haut de gamme, casernes, bibliothèques, bâtiments industriels : jamais deux jobs pareilles.')}
  ${value('03', 'Tu progresses avec nous', 'Les apprentis travaillent aux côtés de compagnons d’expérience pour apprendre le métier comme il faut.')}
  ${value('04', 'Une équipe jeune et dynamique', 'Une entreprise d’ici, fondée en 2018 dans Lanaudière, où ton opinion compte vraiment.')}
  </div>
</section>
<section class="band light">
  <div><span class="eyebrow accent">Postes offerts</span><h2>On embauche</h2></div>
  <div class="grid3">
  ${job('Division toiture', 'Ferblantier-couvreur', 'Compagnon ou apprenti', 'Pose de tôle à joints debout, de tôle à vis dissimulées et de bardeau d’acier sur des toitures résidentielles et commerciales.')}
  ${job('Division façade', 'Poseur de revêtement extérieur', 'Compagnon ou apprenti', 'Installation de revêtements d’acier, d’aluminium, de Canexel et de fibrociment, de la sous-structure jusqu’aux finitions.')}
  ${job('Les deux divisions', 'Manœuvre en construction', 'Aucune expérience requise', 'Tu veux entrer dans l’industrie ? Commence comme manœuvre et apprends le métier sur nos chantiers.')}
  </div>
</section>
<section class="band light apply" id="postuler">
  <div class="apply-intro">
    <span class="eyebrow accent">Candidature</span>
    <h2>Postuler</h2>
    <p>Remplis le formulaire, ça prend deux minutes. Pas de CV ? Pas grave, envoie quand même ta candidature.</p>
    <div class="call-block"><span class="eyebrow">Tu préfères appeler ?</span><a href="tel:+14507606649">450-760-6649</a><span>Lundi au vendredi, 7 h à 17 h</span></div>
  </div>
  <div class="form-wrap">
  <form class="fkl-form" data-form="emploi" enctype="multipart/form-data">
    ${honeypot}
    ${contactFields}
    <div class="two">${select('poste', 'Poste recherché', ['Ferblantier-couvreur', 'Poseur de revêtement extérieur', 'Manœuvre en construction', 'Candidature spontanée'], true)}${select('statut', 'Ton statut à la CCQ', ['Compagnon', 'Apprenti – 1re période', 'Apprenti – 2e période', 'Apprenti – 3e période', 'Pas encore de carte (je veux commencer)'], true)}</div>
    <div class="two">${input('metier', 'Métier (si tu as une carte)', { ph: 'Ex. : ferblantier, charpentier-menuisier' })}${input('experience', 'Années d’expérience', { type: 'number', ph: 'Ex. : 3', extra: 'min="0" max="60"' })}</div>
    ${choices('asp', 'As-tu ton ASP Construction ?', ['Oui', 'Non', 'En cours'])}
    ${choices('permis', 'As-tu un permis de conduire valide ?', ['Oui', 'Non'], { cols: 2 })}
    <label class="field"><span>Ton CV (facultatif)</span><span class="hint">PDF, Word ou une photo de ton CV, 10 Mo maximum.</span><input type="file" name="cv" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" data-max-files="1" data-max-mb="10"></label>
    <label class="field"><span>Parle-nous de toi</span><textarea name="message" rows="5" maxlength="5000" placeholder="Ton expérience, tes disponibilités, ce que tu recherches…"></textarea></label>
    ${consent('J’accepte que FKL Constructions utilise ces renseignements pour traiter ma candidature.')}
    ${submit('Envoyer ma candidature')}
  </form>
  ${success('Merci, ta candidature est envoyée.', 'On regarde ça et on te revient rapidement. Tu peux aussi nous appeler au 450-760-6649.', 'Envoyer une autre candidature')}
  </div>
</section>`,
});

/* ---------- À propos ---------- */
const year = (y, title, text, first) => `<div class="value${first ? ' first' : ''}"><span class="year">${y}</span><strong>${title}</strong><p>${text}</p></div>`;
const person = (p, pos, role, name, company, text) => `<article class="person"><img src="${src(p[0])}" alt="${p[1]}" loading="lazy" style="object-position:${pos}"><span class="eyebrow accent">${role}</span><h3>${name}</h3><strong>${company}</strong><p>${text}</p></article>`;
const stars = `<div class="stars" role="img" aria-label="5 étoiles sur 5">${star.repeat(5)}</div>`;
const review = (quote, name, kind) => `<figure class="card review">${stars}<blockquote>« ${quote} »</blockquote><figcaption><strong>${name}</strong><span class="eyebrow">Avis Google · ${kind}</span></figcaption></figure>`;
const stat = (n, label) => `<div><span>${n}</span><small>${label}</small></div>`;

page('a-propos.html', {
  title: 'À propos – FKL Constructions',
  description: 'Constructions FKL et les Couvertures Métalliques FKL inc. : revêtement extérieur et toiture métallique dans Lanaudière depuis 2018.',
  body: `<section class="hero">
  ${bg('6e195f00b0031c768345b02c00ac88ca', 'center 45%')}
  <div class="hero-copy">
    <span class="eyebrow">À propos</span>
    <h1>Deux entreprises,<br>une même exigence</h1>
    <p>Constructions FKL et les Couvertures Métalliques FKL inc. réunissent le revêtement extérieur et la toiture métallique sous un même toit, dans Lanaudière depuis 2018.</p>
  </div>
</section>
<section class="band">
  <div class="band-head"><h2>Notre histoire</h2><p>Une croissance bâtie sur la confiance, un chantier à la fois.</p></div>
  <div class="grid4">
  ${year('2018', 'Fondation de Constructions FKL', 'Francis-Karl Latour lance son entreprise d’installation de revêtement extérieur commercial. Steven Robitaille est à ses côtés dès le premier jour.', true)}
  ${year('2022', 'Steven devient associé', 'Bras droit de Francis-Karl depuis le début, Steven apporte son expertise en toitures métalliques et devient associé.')}
  ${year('2023', 'Les Couvertures Métalliques FKL inc.', 'Naissance de l’entreprise spécialisée en couvertures métalliques, fondée en partenariat avec Steven.')}
  ${year('Aujourd’hui', 'Une équipe en constante expansion', 'Deux entreprises, une même exigence, et de nouveaux membres qui se joignent à l’équipe.')}
  </div>
</section>
<section class="band light">
  <div class="band-head"><div><span class="eyebrow accent">L’équipe de direction</span><h2>Un duo dynamique</h2></div><p>Francis et Steven allient leur expertise pour une transformation durable de vos bâtiments, et laissent toujours votre terrain propre après les travaux.</p></div>
  <div class="people">
  ${person(portraits.francis, 'center 12%', 'Fondateur', 'Francis-Karl Latour', 'Constructions FKL · Revêtement extérieur commercial', 'Entrepreneur à son compte, Francis-Karl tenait à bâtir ses propres entreprises. Il fonde Constructions FKL en 2018, puis les Couvertures Métalliques FKL inc. en 2023.')}
  ${person(portraits.steven, 'center 18%', 'Associé', 'Steven Robitaille', 'Couvertures Métalliques FKL inc. · Toitures métalliques', 'Premier pionnier de FKL, Steven est le bras droit de Francis-Karl depuis 2018. Spécialiste des toitures métalliques, il devient associé en 2022.')}
  </div>
</section>
<section class="stats light">${stat('2018', 'Année de fondation')}${stat('2', 'Entreprises spécialisées')}${stat('100 km', 'Autour de Joliette')}${stat('5,0 ★', '15 avis Google')}</section>
<section class="band">
  <h2>Nos engagements</h2>
  <div class="grid3">
  ${value('01', 'Un service clés en main', 'Toiture, revêtement ou les deux : un seul interlocuteur, du premier appel à la dernière vis.')}
  ${value('02', 'Un terrain laissé propre', 'Des conteneurs sur chaque chantier, pour que la seule trace de notre passage soit un travail bien fait.')}
  ${value('03', 'Un savoir-faire certifié', 'Membres de l’APCHQ, licenciés à la RBQ, et des matériaux de fournisseurs reconnus comme Vicwest, James Hardie et Panfab.')}
  </div>
</section>
<section class="band light reviews">
  <div class="score">
    <span class="eyebrow accent">Avis de nos clients</span>
    <div><span class="big">5,0</span> sur 5</div>
    ${stars}
    <span>Basé sur 15 avis Google</span>
    <p>On a travaillé chez vous ? Votre avis aide d’autres propriétaires à nous faire confiance, et ça prend moins d’une minute.</p>
    <a class="btn btn-dark" href="${reviewUrl}" target="_blank" rel="noopener">Laisser un avis Google${arrow}</a>
  </div>
  <div class="grid3">
  ${review('Vraiment contente des travaux effectués sur ma toiture. Service professionnel et courtois !', 'Natasha Dassylva', 'Toiture')}
  ${review('L’équipe a réalisé le plus beau revêtement que j’aie jamais vu.', 'Keven Lemay', 'Revêtement')}
  ${review('Une équipe jeune, dynamique et professionnelle. Un service exceptionnel pour notre toiture de tôle.', 'James Craveiro', 'Toiture')}
  </div>
</section>
<section class="team">
  <img src="${src('f0dd5bb9cf3e2b367df3deb612321387')}" alt="Maison blanche avec toiture métallique brune et piscine, vue aérienne" loading="lazy">
  <div>
    <span class="eyebrow">Esprit d’équipe</span>
    <h2>Plus qu’une équipe de chantier</h2>
    <p>Un travail soigné, c’est aussi une équipe qui se tient. En dehors des chantiers, on se retrouve pour des sorties en sea-doo, du camping et plus encore.</p>
    <div class="links"><a class="text-btn" href="emplois.html">Joindre l’équipe${arrow}</a><a class="text-btn" href="soumission.html">Demander une soumission${arrow}</a></div>
  </div>
</section>`,
});

// Checklist of the photos still to provide.
const alts = new Map([...roofing, ...siding].map(([, id, alt]) => [id, alt]));
for (const [id, alt] of Object.values(portraits)) alts.set(id, alt);
fs.writeFileSync(path.join(root, 'PHOTOS-MANQUANTES.md'), missing.size
  ? `# Photos manquantes (${missing.size} sur ${used.size})\n\nDéposer chaque photo dans \`design/photos/\`, nommée par son identifiant (ex. \`<id>.jpg\`), puis lancer \`node build.js\`.\n\n| Identifiant | Description |\n|---|---|\n${[...missing].map(id => `| ${id} | ${alts.get(id) || ''} |`).join('\n')}\n`
  : '# Photos manquantes\n\nAucune.\n');

console.log(`Built site/ : ${used.size - missing.size}/${used.size} photos, ${missing.size} placeholders`);
