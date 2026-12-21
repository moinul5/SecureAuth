# Security tests — attack demonstrations

Controlled, local-only attack demos against Part 1 (vulnerable system).
Nothing in this folder may target a public network or real accounts —
the scripts are hard-coded to `127.0.0.1` and your own test accounts.

## Demo 1 — Online password guessing (brute force)

Part 1 has no rate limiting and no account lockout, so an attacker can guess
passwords forever. With the server running (`npm run dev`) and a test account
registered with a weak password:

```bash
node security-tests/brute-force.js victim@test.local
```

It tries the common passwords in `wordlist.txt` against the login API until
one succeeds. Verified result: account with password `123456` compromised in
23 attempts (0.3s), nothing blocked the guessing.

## Demo 2 — Cracking a leaked MD5 hash

If the database leaks, Part 1 exposes unsalted MD5 hashes. Copy a
`passwordHash` value from Compass (`secureauth` → `vulnerable_users`) and run:

```bash
node security-tests/md5-crack.js e10adc3949ba59abbe56e057f20f883e
```

Verified result: `CRACKED: "123456"` in 3 ms. Real attackers use wordlists
with billions of entries, and MD5 allows billions of guesses per second.

## Expected result against Part 2 (secure system)

The same demos will be run against Part 2: guessing gets rate-limited and
the account locks, and Argon2id salted hashes make offline cracking
impractical. Results will be documented here for comparison.
