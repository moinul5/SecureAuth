/**
 * Part 1 end-to-end test against a throwaway in-memory MongoDB.
 * Proves the intended weaknesses actually exist:
 * weak password accepted, MD5 storage, unlimited wrong logins.
 *   npm run test:vulnerable
 */
import crypto from 'node:crypto';
import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { VulnerableUser } from '../src/modules/vulnerable/vulnerableUser.model.js';

const md5 = (t) => crypto.createHash('md5').update(t).digest('hex');
const check = (name, ok) => {
  console.log(`[test:vulnerable] ${ok ? 'PASS' : 'FAIL'} — ${name}`);
  if (!ok) process.exitCode = 1;
};

async function main() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const memoryServer = await MongoMemoryServer.create();
  await connectDatabase(memoryServer.getUri('secureauth'));
  const server = app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}/api/vulnerable`;
  const post = (path, body, cookie) =>
    fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
      body: JSON.stringify(body),
    });

  try {
    // 1. Weak password registration is accepted.
    const reg = await post('/register', { username: 'demo', email: 'demo@test.local', password: '123456' });
    check(`weak password "123456" accepted (HTTP ${reg.status})`, reg.status === 201);
    const cookie = reg.headers.get('set-cookie')?.split(';')[0];
    check('JWT cookie issued', Boolean(cookie));

    // 2. Stored hash is exactly unsalted MD5.
    const stored = await VulnerableUser.findOne({ email: 'demo@test.local' });
    console.log(`[test:vulnerable] stored passwordHash = ${stored.passwordHash}`);
    check('password stored as unsalted MD5', stored.passwordHash === md5('123456'));

    // 3. Profile works with the cookie, blocked without it.
    const profile = await fetch(`${base}/profile`, { headers: { Cookie: cookie } });
    check(`profile with login (HTTP ${profile.status})`, profile.status === 200);
    const anon = await fetch(`${base}/profile`);
    check(`profile without login blocked (HTTP ${anon.status})`, anon.status === 401);

    // 4. Unlimited wrong logins: 10 failures, never locked or rate-limited.
    let lastStatus = 0;
    for (let i = 0; i < 10; i++) {
      lastStatus = (await post('/login', { email: 'demo@test.local', password: 'wrong' })).status;
    }
    check(`10 wrong logins, still just 401 (no lockout/rate limit)`, lastStatus === 401);

    // 5. Correct login still works after all those failures.
    const login = await post('/login', { email: 'demo@test.local', password: '123456' });
    check(`correct login after failures (HTTP ${login.status})`, login.status === 200);

    // 6. Logout.
    const logout = await post('/logout', {}, cookie);
    check(`logout (HTTP ${logout.status})`, logout.status === 200);

    console.log(process.exitCode ? '[test:vulnerable] SOME CHECKS FAILED' : '[test:vulnerable] ALL PASS');
  } finally {
    server.close();
    await disconnectDatabase();
    await memoryServer.stop();
  }
}

main().catch((err) => {
  console.error('[test:vulnerable] FAIL —', err.message);
  process.exit(1);
});
