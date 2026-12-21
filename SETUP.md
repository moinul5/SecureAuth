# SecureAuth — Full setup instruction (run on any PC)

Follow top to bottom. Nothing is assumed except a Windows PC with internet.
Part 1 = vulnerable login (red). Part 2 = secure login (green, coming next).
Local demo only: test accounts only, never real passwords.

---

## 1. Install Node.js (one time per PC)
1. Go to https://nodejs.org and download the **LTS** version for Windows.
2. Run the installer, click Next through everything, keep defaults.
3. Check: open a terminal (PowerShell) and run:
   ```
   node --version
   npm --version
   ```
   Both must print a version number.

## 2. Install MongoDB Community Server (the database — one time per PC)
1. Go to https://www.mongodb.com/try/download/community-edition
2. Choose **Windows x64**, package **msi**, click Download.
3. Run the installer → **Complete** setup.
4. Keep **"Install MongoDB as a Service"** ticked. Finish.
5. No username/password is created or needed. Local MongoDB has no credential.

> Compass alone is NOT enough. Community Server stores the data;
> Compass only shows it. You need both.

## 3. Install MongoDB Compass (the viewer — one time per PC)
1. Go to https://www.mongodb.com/try/download/compass
2. Download for Windows, install with defaults.
   (The Community Server installer may also offer Compass — ticking that is fine.)

## 4. Start MongoDB and check it
1. Press **Windows key + R**, type `services.msc`, press Enter.
2. Find **MongoDB Server (MongoDB)** in the list.
3. If Status is not **Running**: right-click → **Start**.
4. Open Compass, paste exactly this, click **Connect**:
   ```
   mongodb://127.0.0.1:27017
   ```
5. You should see databases like `admin`, `config`, `local`.
   "Connection refused" = the service in step 4.3 is not running.

## 5. Get the project on the PC
1. Copy `SecureAuth-part1-vulnerable.zip` to the PC.
2. Right-click → Extract All. You get a `SecureAuth` folder.
3. Open a terminal **inside the SecureAuth folder**
   (open the folder, right-click empty space → Open in Terminal,
   or in PowerShell: `cd path\to\SecureAuth`).
   All commands below run from this main folder — NOT inside `client` or `server`.

## 6. Create the .env file (required — do not skip)
The zip does not contain `.env` (secrets are never shipped). Create it:
```
Copy-Item server/.env.example server/.env
```
(Mac/Linux: `cp server/.env.example server/.env`)

This creates `server/.env`. It already contains the correct local settings:
```
NODE_ENV=development
HOST=127.0.0.1
PORT=5000
CLIENT_ORIGIN=http://127.0.0.1:5173
MONGODB_URI=mongodb://127.0.0.1:27017/secureauth
ENABLE_VULNERABLE_AUTH=true
JWT_SECRET=replace-with-a-long-random-secret
```
- Do NOT edit `server/src/config/env.js`. Settings go in `.env` only.
- No MongoDB credential to add — the URI has no username/password on purpose.
- Optional: change `JWT_SECRET` to any long random text.

## 7. Install project packages (one time per PC)
From the SecureAuth folder:
```
npm run install:all
```
This installs root + client + server packages together.
Do NOT run plain `npm install` inside client/server separately.
Wait until it finishes without errors (needs internet, a few minutes).

## 8. Run the website (every time)
From the SecureAuth folder:
```
npm run dev
```
- This starts BOTH parts: server (port 5000) and client (port 5173).
- Terminal must show: `[db] connected to secureauth`
- Open in browser: **http://127.0.0.1:5173**
- Stop everything with **Ctrl+C** in the terminal.

> Do NOT use `npm run dev:demo` for the real demo. Demo mode uses a
> temporary in-memory database: accounts vanish on restart and Compass
> cannot see them. Demo mode is only for a quick look with no MongoDB.

## 9. Show Part 1 (vulnerable) — the demo
1. Home page → red card → **Try vulnerable register**.
2. Register with any email and weak password `123456` → **accepted**
   (weakness 1: no password policy).
3. Compass → refresh → database `secureauth` → collection `vulnerable_users`.
   Your user is there with:
   `passwordHash: "e10adc3949ba59abbe56e057f20f883e"` — that is MD5 of `123456`
   (weakness 2: unsalted MD5, same password = same hash, cracks in seconds).
4. On the site, log out. Try wrong passwords 10+ times → never blocked
   (weakness 3: no rate limit, no lockout).
5. Log in with the correct password → straight in, no phone code
   (weakness 4: no 2FA).

Say: *"This is Part 1, the vulnerable system. In Part 2, the same website
fixes all four problems, so we can compare."*

## 10. Troubleshooting
| Problem | Fix |
|---|---|
| `Could not connect to MongoDB` / `waiting for file changes` | MongoDB service not running → step 4, then Ctrl+C and `npm run dev` again |
| Compass: `connection refused` | Same as above — start the MongoDB service |
| Compass connects but no `secureauth` database | Register a user on the site first (step 9.2), then refresh Compass. Also make sure you ran `npm run dev`, not `dev:demo` |
| `npm` not recognized | Node.js not installed → step 1, then reopen terminal |
| Port 5000/5173 already in use | Old copy still running → Ctrl+C in that terminal, or close it, then `npm run dev` |
| Register page errors / blank | Check terminal shows `[db] connected to secureauth`; check `server/.env` exists (step 6) |

## Quick command summary
```
Copy-Item server/.env.example server/.env   # one time
npm run install:all                          # one time
npm run dev                                  # every run → http://127.0.0.1:5173
```
