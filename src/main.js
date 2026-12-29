// Mobile menu
const menu = document.querySelector('.menu');
document.querySelector('.menu-open').addEventListener('click', () => menu.showModal());
document.querySelector('.menu-close').addEventListener('click', () => menu.close());
matchMedia('(min-width:1181px)').addEventListener('change', e => { if (e.matches) menu.close(); });

// Division tabs (roofing / siding). "#revetements" in the URL selects siding.
const tabButtons = [...document.querySelectorAll('[data-tab]')];
function selectDivision(division) {
  tabButtons.forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === division)));
  document.querySelectorAll('[data-when]').forEach(el => {
    el.hidden = el.dataset.when !== division;
    if (el.matches('fieldset')) el.disabled = el.hidden;
  });
  const field = document.querySelector('input[name=division]');
  if (field) field.value = division === 'rev' ? 'Façade' : 'Toiture';
}
if (tabButtons.length) {
  const fromHash = () => selectDivision(location.hash === '#revetements' ? 'rev' : 'toit');
  tabButtons.forEach(b => b.addEventListener('click', () => {
    history.replaceState(null, '', b.dataset.tab === 'rev' ? '#revetements' : location.pathname + location.search);
    fromHash();
  }));
  addEventListener('hashchange', fromHash);
  fromHash();
}

// "Postuler" on a job card preselects the position.
document.querySelectorAll('[data-poste]').forEach(link => link.addEventListener('click', () => {
  document.querySelector('select[name=poste]').value = link.dataset.poste;
}));

// Forms
function fileError(input) {
  const files = [...input.files];
  const allowed = input.accept.split(',');
  if (files.length > Number(input.dataset.maxFiles)) return `Maximum ${input.dataset.maxFiles} fichier(s).`;
  if (files.some(f => !allowed.some(ext => f.name.toLowerCase().endsWith(ext)))) return 'Format de fichier non accepté.';
  if (files.reduce((sum, f) => sum + f.size, 0) > input.dataset.maxMb * 1024 * 1024) return `Les fichiers dépassent ${input.dataset.maxMb} Mo.`;
  return '';
}

document.querySelectorAll('.fkl-form').forEach(form => {
  const wrap = form.parentElement;
  const success = wrap.querySelector('.success');
  const status = form.querySelector('.form-status');
  const button = form.querySelector('[type=submit]');
  const say = message => { status.textContent = message; status.hidden = !message; };
  const phone = window.FKL_CONFIG?.phone || '450-760-6649';
  let shownAt = Date.now();

  form.querySelectorAll('input[type=file]').forEach(input =>
    input.addEventListener('change', () => input.setCustomValidity(fileError(input))));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    say('');
    // Spam traps: hidden field filled in, or sent faster than a person can type.
    if (form.querySelector("[name=site_web]").value || Date.now() - shownAt < 3000) return;

    const endpoint = (window.FKL_CONFIG?.endpoints || {})[form.dataset.form];
    if (!endpoint) {
      say('L’envoi en ligne n’est pas encore activé : votre demande n’a pas été transmise. Appelez-nous au ' + phone + '.');
      return;
    }
    button.disabled = true;
    try {
      const response = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(response.status);
      form.hidden = true;
      success.hidden = false;
      success.focus();
    } catch {
      say('L’envoi a échoué. Réessayez, ou appelez-nous au ' + phone + '.');
    } finally {
      button.disabled = false;
    }
  });

  success.querySelector('.again').addEventListener('click', () => {
    form.reset();
    success.hidden = true;
    form.hidden = false;
    shownAt = Date.now();
    const selected = tabButtons.find(b => b.getAttribute('aria-selected') === 'true');
    if (selected) selectDivision(selected.dataset.tab);
  });
});
