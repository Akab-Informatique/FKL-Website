// The editor is generated from content.json, so new fields show up without changing this file.
const sections = {
  entreprise: 'Coordonnées', accueil: 'Accueil', realisations: 'Réalisations', soumission: 'Soumission',
  emplois: 'Emplois', aPropos: 'À propos', formulaires: 'Envoi des formulaires',
};
const labels = {
  telephone: 'Téléphone', heures: 'Heures d’ouverture', region: 'Région (bas de page)', territoire: 'Territoire desservi',
  association: 'Association', rbqToiture: 'Licence RBQ toiture', rbqRevetement: 'Licence RBQ revêtement',
  noteGoogle: 'Note Google', nombreAvis: 'Nombre d’avis Google', lienAvis: 'Lien pour laisser un avis',
  titreOnglet: 'Titre de l’onglet du navigateur', description: 'Description',
  surtitre: 'Surtitre', titre: 'Titre', texte: 'Texte', appel: 'Phrase d’appel à l’action',
  toiture: 'Porte : couvertures', revetement: 'Porte : revêtements', image: 'Photo',
  texteToiture: 'Texte couvertures', texteRevetement: 'Texte revêtements', texteToitureMobile: 'Texte couvertures (téléphone)',
  imageToiture: 'Photo d’en-tête couvertures', imageRevetement: 'Photo d’en-tête revêtements',
  photosToiture: 'Galerie couvertures métalliques', photosRevetement: 'Galerie revêtements extérieurs',
  introPourquoi: 'Introduction « Pourquoi FKL »', titrePourquoiMobile: 'Titre « Pourquoi FKL » (téléphone)',
  introPourquoiMobile: 'Introduction « Pourquoi FKL » (téléphone)', raisons: 'Raisons', postes: 'Postes offerts',
  division: 'Division', niveau: 'Niveau', introCandidature: 'Introduction de la candidature',
  introHistoire: 'Introduction de l’histoire', histoire: 'Notre histoire', annee: 'Année', introEquipe: 'Introduction de l’équipe',
  personnes: 'Direction', role: 'Rôle', nom: 'Nom', entreprise: 'Entreprise', cadrage: 'Cadrage de la photo',
  chiffres: 'Chiffres clés', valeur: 'Chiffre', libelle: 'Légende', libelleMobile: 'Légende (téléphone)',
  engagements: 'Engagements', avis: 'Avis de clients', espritTitre: 'Esprit d’équipe : titre', espritTexte: 'Esprit d’équipe : texte',
  espritImage: 'Esprit d’équipe : photo', espritDescription: 'Esprit d’équipe : description de la photo',
  adresseSoumission: 'Adresse de réception des soumissions', adresseEmploi: 'Adresse de réception des candidatures', taille: 'Taille dans la galerie',
};
const hints = {
  adresseSoumission: 'Adresse web (https://…) du service qui reçoit le formulaire. Vide : le formulaire invite à téléphoner.',
  adresseEmploi: 'Même principe pour les candidatures.',
  cadrage: 'Exemple : center 12% (plus le pourcentage est petit, plus on voit le haut).',
  description: 'Décrit la photo pour les personnes qui ne la voient pas.',
};

const $ = id => document.getElementById(id);
let data, current = 'entreprise', dirty = false;
const templates = new Map();

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}
function say(message, error = false) {
  $('status').textContent = message;
  $('status').className = error ? 'error' : '';
}
function changed() {
  dirty = true;
  $('save').disabled = false;
  say('Modifications non enregistrées');
}
async function api(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { 'X-FKL-Admin': '1' } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Erreur ' + res.status);
  return body;
}

// Large camera pictures are reduced to 2000 px before upload so pages stay fast.
async function shrink(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 700 * 1024 && /jpeg|png|webp/.test(file.type)) return file;
  const canvas = el('canvas', { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.82));
}

function photoField(owner) {
  const box = el('div', { className: 'photo' });
  const draw = () => {
    const input = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp' });
    input.setAttribute('aria-label', 'Choisir une photo');
    input.addEventListener('change', async () => {
      if (!input.files[0]) return;
      say('Envoi de la photo…');
      try {
        const { name } = await api('/api/photo', { method: 'POST', body: await shrink(input.files[0]) });
        owner.photo = name;
        owner.ref = '';
        draw();
        changed();
      } catch (err) { say(err.message, true); }
    });
    box.replaceChildren(owner.photo ? el('img', { src: '/photos/' + encodeURIComponent(owner.photo), alt: '', loading: 'lazy' })
      : el('div', { className: 'empty', textContent: 'Aucune photo' }), input);
  };
  draw();
  return box;
}

function scalarField(owner, key) {
  const label = el('label', { className: 'field' }, el('span', { textContent: labels[key] || key }), hints[key] && (key !== 'description' || 'photo' in owner) && el('small', { textContent: hints[key] }));
  let input;
  if (key === 'taille') {
    input = el('select');
    [[3, 'Petite (quart)'], [4, 'Normale (tiers)'], [8, 'Grande (deux tiers)'], [12, 'Pleine largeur']]
      .forEach(([v, t]) => input.append(el('option', { value: v, textContent: t })));
  } else {
    const value = String(owner[key] ?? '');
    input = value.length > 60 || value.includes('\n') || /^texte|^intro/i.test(key)
      ? el('textarea', { rows: Math.min(6, Math.max(2, Math.ceil(value.length / 80))) })
      : el('input', { type: 'text' });
  }
  input.value = owner[key] ?? '';
  input.addEventListener('input', () => { owner[key] = key === 'taille' ? Number(input.value) : input.value; changed(); });
  label.append(input);
  return label;
}

// Empty copy of an item, used by the "Ajouter" buttons.
function blank(value) {
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === 'taille' ? 4 : k === 'cadrage' ? 'center' : blank(v)]));
  return typeof value === 'number' ? 0 : '';
}

function fields(object) {
  const out = [];
  if ('photo' in object) out.push(photoField(object));
  for (const [key, value] of Object.entries(object)) {
    if (key === 'photo' || key === 'ref') continue;
    if (Array.isArray(value)) out.push(listField(object, key));
    else if (value && typeof value === 'object') out.push(group(labels[key] || key, fields(value)));
    else out.push(scalarField(object, key));
  }
  return out;
}

function group(title, children, open = false) {
  return el('details', { open }, el('summary', { textContent: title }), el('div', { className: 'body' }, ...children));
}

function listField(owner, key) {
  const list = owner[key];
  if (list[0] !== undefined) templates.set(key, blank(list[0]));
  const body = el('div', { className: 'body' });
  const summary = el('summary');
  const details = el('details', {}, summary, body);
  const move = (from, to) => { const [item] = list.splice(from, 1); list.splice(to, 0, item); changed(); draw(); };
  const button = (textContent, title, onclick, disabled = false) => {
    const b = el('button', { type: 'button', textContent, title, onclick, disabled });
    b.setAttribute('aria-label', title);
    return b;
  };
  const add = top => el('button', { type: 'button', textContent: top ? '+ Ajouter au début' : '+ Ajouter à la fin', onclick: () => {
    list[top ? 'unshift' : 'push'](structuredClone(templates.get(key)));
    changed();
    draw();
  } });
  // The items are only built when the section is open: the galleries hold many photos.
  const draw = () => {
    summary.textContent = `${labels[key] || key} (${list.length})`;
    if (!details.open) return;
    body.replaceChildren(add(true), ...list.map((item, i) => el('div', { className: 'item' },
      el('div', { className: 'item-head' },
        el('span', { textContent: `${i + 1}. ${item.titre || item.nom || item.annee || item.valeur || item.description || ''}` }),
        button('↑', 'Monter', () => move(i, i - 1), i === 0),
        button('↓', 'Descendre', () => move(i, i + 1), i === list.length - 1),
        button('Retirer', 'Retirer cet élément', () => {
          if (confirm('Retirer cet élément ?')) { list.splice(i, 1); changed(); draw(); }
        }, list.length === 1)),
      ...fields(item))), add(false));
  };
  details.addEventListener('toggle', draw);
  draw();
  return details;
}

function render() {
  $('tabs').replaceChildren(...Object.keys(data).map(key => {
    const b = el('button', { type: 'button', textContent: sections[key] || key, onclick: () => { current = key; render(); window.scrollTo(0, 0); } });
    if (key === current) b.setAttribute('aria-current', 'page');
    return b;
  }));
  $('editor').replaceChildren(el('h1', { textContent: sections[current] || current }), ...fields(data[current]));
}

$('save').addEventListener('click', async () => {
  $('save').disabled = true;
  say('Enregistrement…');
  try {
    const { total, missing } = await api('/api/content', { method: 'POST', body: JSON.stringify(data) });
    dirty = false;
    say(missing ? `Enregistré. ${missing} photo(s) manquante(s) sur ${total}.` : 'Enregistré. Le site est à jour sur cet ordinateur.');
  } catch (err) {
    $('save').disabled = false;
    say(err.message, true);
  }
});

$('publish').addEventListener('click', async () => {
  if (dirty) return say('Enregistrez d’abord vos modifications.', true);
  if (!confirm('Envoyer le contenu et le site sur GitHub ? Ce dépôt est public.')) return;
  $('publish').disabled = true;
  say('Envoi vers GitHub…');
  try { say((await api('/api/publish', { method: 'POST' })).message); }
  catch (err) { say(err.message, true); }
  $('publish').disabled = false;
});

window.addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

api('/api/content').then(content => { data = content; render(); }).catch(err => say(err.message, true));
