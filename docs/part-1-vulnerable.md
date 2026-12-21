# Part 1 — Vulnerable system (done)

Simple website, two logins planned: this is the **not-secure** one.
The secure one (Part 2) reuses the same screens with the fixes.

## Try it
`npm run dev`, open http://127.0.0.1:5173, click **Try vulnerable register**.
Register with a weak password like `123456` — it is accepted.
Pages: `/vulnerable/register`, `/vulnerable/login`, `/vulnerable/profile`.

## API
- `POST /api/vulnerable/register` — username, email, password (weak OK)
- `POST /api/vulnerable/login` — unlimited attempts
- `GET  /api/vulnerable/profile` — needs the JWT cookie
- `POST /api/vulnerable/logout`

## Weaknesses (on purpose, for the demo)
1. Passwords stored as **unsalted MD5** in `vulnerable_users`
   (`123456` -> `e10adc3949ba59abbe56e057f20f883e`, same for every user).
2. **Weak passwords allowed** — no policy.
3. **No rate limiting, no lockout** — guess forever.
4. **No 2FA** — password alone is enough.

Verified by `npm run test:vulnerable` (all checks PASS, 2026-12-20).
Local only: bound to 127.0.0.1, mounted only in development with
`ENABLE_VULNERABLE_AUTH=true`. Test accounts only.
