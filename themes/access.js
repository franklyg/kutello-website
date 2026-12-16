const COOKIE = 'kutello_themes';
const TOKEN = '7b89b41887e963b87013f48526f953823cc6cd1206eaae741ed823a766f3d86f';
const STORAGE = 'kutello-themes-access';

const digest = async password => {
  const data = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
};

const readCookie = name =>
  document.cookie.split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`))?.slice(name.length + 1);

export const hasThemesAccess = () =>
  sessionStorage.getItem(STORAGE) === TOKEN || readCookie(COOKIE) === TOKEN;

export const grantThemesAccess = () => {
  sessionStorage.setItem(STORAGE, TOKEN);
  document.cookie = `${COOKIE}=${TOKEN}; Path=/themes; Max-Age=604800; SameSite=Lax`;
};

export const clearThemesAccess = () => {
  sessionStorage.removeItem(STORAGE);
  document.cookie = `${COOKIE}=; Path=/themes; Max-Age=0; SameSite=Lax`;
};

export const verifyThemesPassword = async password => {
  const hash = await digest(password.trim());
  if (hash !== TOKEN) return false;
  grantThemesAccess();
  return true;
};
