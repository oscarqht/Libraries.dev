import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import test from 'node:test';
import studio from '../api/studio.js';

async function listen(t, handler) {
  const server = createServer(handler).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
}

test('Vercel Studio gate after the Vercel build', async (t) => {
  assert.equal(existsSync('dist/studio/app.html'), false);
  const shell = readFileSync('studio-private.html', 'utf8');
  assert.match(shell, /studio-app-/);
  let calls = 0;
  process.env.API_ORIGIN = await listen(t, (req, res) => {
    calls++;
    assert.equal(req.url, '/me');
    assert.match(req.headers.cookie, /^lp_session=\w+$/);
    const value = req.headers.cookie.split('=')[1];
    if (value === 'offline') return req.socket.destroy();
    if (value === 'invalid') return res.end('not JSON');
    if (value === 'error') res.statusCode = 503;
    res.setHeader('Set-Cookie', 'lp_session=renewed; HttpOnly');
    res.end(JSON.stringify({
      authenticated: value !== 'anonymous',
      entitlements: { pro: value === 'malformed' ? 'false' : value !== 'free' },
    }));
  });
  const origin = await listen(t, studio);
  const request = (cookie) => fetch(`${origin}/api/studio`, {
    headers: { cookie }, redirect: 'manual',
  });
  for (const value of ['', 'free', 'anonymous', 'malformed', 'invalid', 'error', 'offline']) {
    await t.test(`deny ${value || 'missing session'}`, async () => {
      const response = await request(value ? `lp_session=${value}` : 'other=1');
      if (!value) assert.equal(calls, 0);
      assert.equal(response.status, 302);
      assert.equal(response.headers.get('location'), '/studio');
      assert.match(response.headers.get('cache-control'), /no-store/);
      assert.equal(response.headers.get('set-cookie'), null);
      assert.equal(await response.text(), '');
    });
  }
  await t.test('serve private HTML and renew Pro session', async () => {
    const response = await request('other=1; lp_session=pro');
    assert.equal(response.status, 200);
    assert.match(response.headers.get('cache-control'), /no-store/);
    assert.equal(response.headers.get('set-cookie'), 'lp_session=renewed; HttpOnly');
    assert.equal(await response.text(), shell);
  });
});
