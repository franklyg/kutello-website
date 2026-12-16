import {hasThemesAccess, verifyThemesPassword, clearThemesAccess} from './access.js';

const gate = document.getElementById('themes-gate');
const library = document.getElementById('themes-library');
const form = document.getElementById('themes-auth');
const status = document.getElementById('themes-status');
const lock = document.getElementById('themes-lock');

const showLibrary = () => {
  document.body.dataset.themesUnlocked = 'true';
  gate?.setAttribute('hidden', '');
  library?.removeAttribute('hidden');
};

const showGate = () => {
  document.body.dataset.themesUnlocked = 'false';
  library?.setAttribute('hidden', '');
  gate?.removeAttribute('hidden');
};

if (hasThemesAccess()) showLibrary();
else showGate();

form?.addEventListener('submit', async event => {
  event.preventDefault();
  status.textContent = '';
  const password = new FormData(form).get('password');
  const ok = await verifyThemesPassword(String(password || ''));
  if (!ok) {
    status.textContent = 'That password is incorrect.';
    form.password.focus();
    form.password.select();
    return;
  }
  status.textContent = '';
  form.reset();
  showLibrary();
});

lock?.addEventListener('click', () => {
  clearThemesAccess();
  showGate();
  form?.password.focus();
});
