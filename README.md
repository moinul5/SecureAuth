# SecureAuth — Comparative Authentication Security System

SecureAuth implements the same authentication system twice — once intentionally
vulnerable, once properly secured — so the difference between weak and strong
authentication can be demonstrated and compared side by side.

## Project status

This project has **two parts**:

| Part | System | Status |
|---|---|---|
| **Part 1** | Vulnerable authentication (System A) | ✅ **Done** — register, login, profile, logout |
| **Part 2** | Secure authentication (System B) | 🔜 Coming next — Argon2id, password policy, lockout, TOTP 2FA |

For now, **Part 1 is complete** and fully runnable by following the
instructions below. When Part 2 is finished, this README will be updated with
its installation and usage instructions as well — the same setup steps will
apply, with any new environment variables and routes documented here.

**Part 1 (Vulnerable)** reproduces common mistakes found in real login
systems: unsalted MD5 password storage, no password policy, no rate limiting
or account lockout, and no two-factor authentication.

**Part 2 (Secure)** will rebuild the same features with Argon2id password
hashing, a strong password policy, rate limiting with account lockout, and
TOTP two-factor authentication.

> **Note:** Part 1 is deliberately weak and is meant for local demonstration
> only. Run it on your own machine with test accounts, and never expose it to
> a public network.

## Features

| Feature | Part 1 — Vulnerable | Part 2 — Secure |
|---|---|---|
| Password storage | MD5, no salt | Argon2id, unique salt |
| Password policy | None | Strong policy, common passwords rejected |
| Brute-force protection | None | Rate limiting + account lockout |
| Two-factor authentication | — | TOTP with QR enrollment |
| Security logging | — | Login events recorded |

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Auth:** JWT (httpOnly cookie)

---

## Installation — run it on any local PC

Follow every step in order. Nothing is assumed except a PC with internet.
(Windows instructions are given; Mac/Linux differences are noted.)

### Step 1 — Install Node.js (one time per PC)

1. Go to https://nodejs.org and download the **LTS** version.
2. Run the installer and keep the default options.
3. Verify in a terminal:

   ```bash
   node --version
   npm --version
   ```

   Both commands must print a version number.

### Step 2 — Install MongoDB Community Server (the database)

1. Go to https://www.mongodb.com/try/download/community-edition
2. Choose **Windows x64**, package **msi**, and download.
3. Run the installer → **Complete** setup.
4. Keep **"Install MongoDB as a Service"** ticked, then finish.
5. No username or password is created or needed — local MongoDB has no
   credential.

> MongoDB Compass alone is **not** enough. The Community Server stores the
> data; Compass only displays it. You need both.

### Step 3 — Install MongoDB Compass (the database viewer)

1. Go to https://www.mongodb.com/try/download/compass
2. Download for your OS and install with default options.
   (The Community Server installer may also offer Compass — that is fine too.)

### Step 4 — Start MongoDB and verify it

1. Press **Windows key + R**, type `services.msc`, press Enter.
2. Find **MongoDB Server (MongoDB)** in the list.
3. If its status is not **Running**, right-click it → **Start**.
4. Open Compass, paste exactly this connection string, and click **Connect**:

   ```
   mongodb://127.0.0.1:27017
   ```

5. You should see databases such as `admin`, `config`, and `local`.
   If Compass says **"connection refused"**, the MongoDB service in step 4.3
   is not running.

### Step 5 — Get the project code

Clone the repository:

```bash
git clone https://github.com/moinul5/SecureAuth.git
cd SecureAuth
```

Or download the ZIP from GitHub (**Code → Download ZIP**), extract it, and
open a terminal inside the extracted `SecureAuth` folder.

> All commands below run from the main `SecureAuth` folder — **not** inside
> `client/` or `server/`.

### Step 6 — Create the `.env` file (required — do not skip)

The repository does not contain `.env` (secrets are never committed). Create
it from the example file:

```powershell
# Windows PowerShell
Copy-Item server/.env.example server/.env
```

```bash
# Mac / Linux
cp server/.env.example server/.env
```

This creates `server/.env` with the correct local settings already filled in:

```
NODE_ENV=development
HOST=127.0.0.1
PORT=5000
CLIENT_ORIGIN=http://127.0.0.1:5173
MONGODB_URI=mongodb://127.0.0.1:27017/secureauth
ENABLE_VULNERABLE_AUTH=true
JWT_SECRET=replace-with-a-long-random-secret
```

- Do **not** edit `server/src/config/env.js` — settings belong in `.env`.
- No MongoDB credential needs to be added; the connection string has no
  username/password on purpose.
- Recommended: change `JWT_SECRET` to any long random text.

### Step 7 — Install project packages (one time per PC)

From the `SecureAuth` folder:

```bash
npm run install:all
```

This installs the root, client, and server packages together. Do not run
plain `npm install` inside `client/` or `server/` separately. Wait until it
finishes without errors (internet required, a few minutes).

### Step 8 — Run the website (every time)

From the `SecureAuth` folder:

```bash
npm run dev
```

- This starts **both** parts: the server (port 5000) and the client
  (port 5173).
- The terminal must show: `[db] connected to secureauth`
- Open in your browser: **http://127.0.0.1:5173**
- Stop everything with **Ctrl+C** in the terminal.

> Do not use `npm run dev:demo` for the real demonstration. Demo mode uses a
> temporary in-memory database: accounts disappear on restart and Compass
> cannot see them. It exists only for a quick look without MongoDB installed.

### Step 9 — Try Part 1 (vulnerable system)

1. On the home page, click **Create account** on the vulnerable system card.
2. Register with any email and a weak password such as `123456` — it is
   **accepted** (weakness 1: no password policy).
3. Open Compass, refresh, and open database `secureauth` → collection
   `vulnerable_users`. Your password is stored as
   `e10adc3949ba59abbe56e057f20f883e` — the MD5 hash of `123456`
   (weakness 2: unsalted MD5; same password always gives the same hash).
4. Log out on the website and try wrong passwords 10+ times — you are never
   blocked (weakness 3: no rate limiting, no lockout).
5. Log in with the correct password — you go straight in, with no phone
   code (weakness 4: no two-factor authentication).

---

## Updating / upgrading to a newer version

When a new version is pushed (for example, when Part 2 is added), update
your local copy like this:

1. Stop the website first (**Ctrl+C** in its terminal).
2. Pull the latest code:

   ```bash
   cd SecureAuth
   git pull
   ```

   If you downloaded the ZIP instead, download the new ZIP, extract it to a
   new folder, and copy your `server/.env` file into the new folder's
   `server/` directory.
3. Reinstall packages, in case dependencies changed:

   ```bash
   npm run install:all
   ```
4. Check `server/.env.example` for any **new** variables (Part 2 will add
   variables for the secure system). If there are new ones, add them to your
   `server/.env` with the values shown in the example. Never overwrite your
   existing `.env` blindly — your `JWT_SECRET` should stay the same.
5. Start again:

   ```bash
   npm run dev
   ```

Your existing accounts stay in MongoDB — updating the code does not delete
the database. To start completely fresh instead, delete the `secureauth`
database in Compass (right-click → Drop Database) and register again.

### Reinstalling from scratch

If something is badly broken, a clean reinstall is:

1. Delete the `SecureAuth` folder.
2. Repeat **Steps 5–8** above (clone, create `.env`, `npm run install:all`,
   `npm run dev`). Node.js and MongoDB (Steps 1–4) do not need reinstalling.

---

## Project structure

```
SecureAuth/
├── client/            React frontend
│   └── src/
│       ├── components/  Navbar
│       ├── pages/       Landing page, vulnerable system pages
│       └── lib/         Axios API client
├── server/            Express backend
│   └── src/
│       ├── config/      Environment config, database connection
│       ├── routes/      Health check route
│       ├── middleware/  Error handling
│       └── modules/
│           ├── vulnerable/  Part 1 — isolated auth module
│           └── secure/      Part 2 — isolated auth module
├── security-tests/    Comparative security tests
└── docs/              Project documentation
```

The two systems share no authentication logic and use separate MongoDB
collections (`vulnerable_users`, `secure_users`), so the weaknesses of
Part 1 cannot affect Part 2.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server and database health |
| POST | `/api/vulnerable/register` | Register (Part 1) |
| POST | `/api/vulnerable/login` | Log in (Part 1) |
| GET | `/api/vulnerable/profile` | Current user profile (Part 1) |
| POST | `/api/vulnerable/logout` | Log out (Part 1) |

Part 2 endpoints (`/api/secure/...`) will be documented here when Part 2 is
complete.

## Attack demonstrations

Showing the weakness is not enough — `security-tests/` contains two working
attack demos against Part 1, so the hacking can be performed live.
Local machine and test accounts only; the scripts refuse any other target.

**Demo 1 — password guessing.** With the server running and a test account
registered with a weak password:

```bash
node security-tests/brute-force.js victim@test.local
```

It tries common passwords against the login API. Because Part 1 has no rate
limiting or lockout, nothing stops it. Verified: password `123456` found in
23 attempts (0.3s).

**Demo 2 — cracking the leaked hash.** Copy a `passwordHash` from Compass
(`secureauth` → `vulnerable_users`) and run:

```bash
node security-tests/md5-crack.js e10adc3949ba59abbe56e057f20f883e
```

Verified: `CRACKED: "123456"` in 3 ms, because MD5 is unsalted and fast.

Both demos will be run again against Part 2, where rate limiting, lockout,
and Argon2id are expected to stop them. See
[security-tests/README.md](security-tests/README.md).

## Tests

```bash
npm run test:vulnerable   # end-to-end test of Part 1
npm run test:smoke        # API health, headers, 404 handling
npm run test:db           # database connection test
npm run build             # production build of the frontend
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `Could not connect to MongoDB` / `waiting for file changes` | MongoDB service not running → Step 4, then Ctrl+C and `npm run dev` again |
| Compass: `connection refused` | Same as above — start the MongoDB service |
| Compass connects but no `secureauth` database | Register a user on the website first (Step 9), then refresh Compass. Also make sure you ran `npm run dev`, not `dev:demo` |
| `npm` not recognized | Node.js not installed → Step 1, then reopen the terminal |
| Port 5000/5173 already in use | An old copy is still running → Ctrl+C in that terminal, then `npm run dev` |
| Register page errors or blank page | Check the terminal shows `[db] connected to secureauth`, and that `server/.env` exists (Step 6) |

## Author

**Moinul Islam** — Department of Computer Science & Engineering,
United International University
