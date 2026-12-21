/**
 * Attack demo 2 — cracking a leaked MD5 password hash.
 *
 * If an attacker steals the database, Part 1 gives them unsalted MD5 hashes.
 * MD5 is extremely fast and identical passwords produce identical hashes, so
 * a dictionary attack recovers weak passwords almost instantly.
 * Part 2 will use Argon2id with a unique salt, which makes this impractical.
 *
 * LOCAL DEMO ONLY: run this only on hashes from your own test database.
 *
 * Usage:
 *   node security-tests/md5-crack.js <md5-hash>
 * Example (the hash of "123456" you will see in Compass):
 *   node security-tests/md5-crack.js e10adc3949ba59abbe56e057f20f883e
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const target = (process.argv[2] ?? '').toLowerCase();
if (!/^[a-f0-9]{32}$/.test(target)) {
  console.error('Usage: node security-tests/md5-crack.js <32-character MD5 hash>');
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const passwords = readFileSync(join(here, 'wordlist.txt'), 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean);

console.log(`Target hash: ${target}`);
console.log(`Trying ${passwords.length} common passwords...\n`);

const started = Date.now();
let attempts = 0;

for (const password of passwords) {
  attempts += 1;
  const hash = createHash('md5').update(password).digest('hex');
  if (hash === target) {
    const ms = Date.now() - started;
    console.log(`CRACKED: "${password}"  (attempt ${attempts}, ${ms} ms)`);
    console.log('Unsalted MD5 + weak password = instant recovery.');
    process.exit(0);
  }
}

console.log('Not in this small wordlist. Real attackers use billions of');
console.log('candidates and MD5 allows billions of guesses per second.');
