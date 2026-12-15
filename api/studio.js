import { readFile } from 'node:fs/promises';

// The Vercel build moves the workbench outside the static document root.
export default async function studio(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  const deny = () => {
    res.writeHead(302, { Location: '/studio' });
    res.end();
  };

  const session = req.headers.cookie?.match(/(?:^|;\s*)(lp_session=[^;\s]+)/);
  if (!session) return deny();

  let renewed;
  try {
    const origin = process.env.API_ORIGIN || 'https://api.libraries.dev';
    const response = await fetch(new URL('/me', origin), {
      headers: { Cookie: session[1], Accept: 'application/json' },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return deny();
    const me = await response.json();
    if (me?.authenticated !== true || me.entitlements?.pro !== true) return deny();
    renewed = response.headers.getSetCookie();
  } catch {
    return deny();
  }

  const html = await readFile('studio-private.html');
  if (renewed.length) res.setHeader('Set-Cookie', renewed);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(html);
}
