import { Router } from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { VulnerableUser } from './vulnerableUser.model.js';
import { env } from '../../config/env.js';

/**
 * PART 1 — INTENTIONALLY VULNERABLE. Local demo only.
 * Weaknesses on purpose: unsalted MD5, weak passwords allowed,
 * no rate limiting, no account lockout, no 2FA.
 */
const router = Router();
const COOKIE = 'vulnerable_token';

// MD5 is fast and unsalted: same password -> same hash for every user,
// and billions of guesses per second are possible offline.
const md5 = (text) => crypto.createHash('md5').update(text).digest('hex');

function issueToken(res, user) {
  const token = jwt.sign(
    { sub: user._id.toString(), email: user.email, system: 'vulnerable' },
    env.jwtSecret,
    { expiresIn: '1d' },
  );
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false, // local http demo only
    maxAge: 24 * 60 * 60 * 1000,
  });
}

const publicUser = (u) => ({
  id: u._id.toString(),
  username: u.username,
  email: u.email,
  createdAt: u.createdAt,
});

// POST /api/vulnerable/register — weak passwords accepted, no policy at all.
router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password } = req.body ?? {};
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email and password are required.' });
    }
    const existing = await VulnerableUser.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: 'Email already registered.' });

    const user = await VulnerableUser.create({
      username,
      email,
      passwordHash: md5(password),
    });
    issueToken(res, user);
    res.status(201).json({ message: 'Registered (vulnerable system).', user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/vulnerable/login — unlimited attempts: no rate limit, no lockout.
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const user = await VulnerableUser.findOne({ email: email.toLowerCase() });
    if (!user || user.passwordHash !== md5(password)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    issueToken(res, user);
    res.json({ message: 'Login successful (vulnerable system).', user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies?.[COOKIE] ?? '', env.jwtSecret);
    if (payload.system !== 'vulnerable') throw new Error('wrong system');
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: 'Not logged in.' });
  }
}

// GET /api/vulnerable/profile
router.get('/profile', requireAuth, async (req, res, next) => {
  try {
    const user = await VulnerableUser.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: publicUser(user), system: 'vulnerable' });
  } catch (err) {
    next(err);
  }
});

// POST /api/vulnerable/logout
router.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE);
  res.json({ message: 'Logged out.' });
});

export default router;
