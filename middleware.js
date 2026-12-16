import { next } from '@vercel/functions';

const COOKIE = 'kutello_themes';
const TOKEN = '7b89b41887e963b87013f48526f953823cc6cd1206eaae741ed823a766f3d86f';

export const config = {
  matcher: ['/themes/files/:path*'],
};

function authorized(request) {
  const cookie = request.headers.get('cookie') || '';
  return cookie.split(';').some(part => part.trim() === `${COOKIE}=${TOKEN}`);
}

export default function middleware(request) {
  if (authorized(request)) return next();
  const url = new URL('/themes/', request.url);
  const pathname = new URL(request.url).pathname;
  url.searchParams.set('next', pathname);
  return Response.redirect(url, 302);
}
