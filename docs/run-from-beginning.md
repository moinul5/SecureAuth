# Run SecureAuth from the beginning (real MongoDB, not demo)

You already have Compass (the viewer). You also need the **MongoDB server**
(the actual database). Compass alone cannot store anything.

## Step 1 — Install MongoDB Community Server
Download: https://www.mongodb.com/try/download/community-edition
- Windows: choose **Windows x64**, package **msi**, run it, choose **Complete**,
  keep "Install MongoDB as a Service" ticked. It then runs automatically.
- No username/password needed. Local MongoDB asks for no credential.

## Step 2 — Check Compass connects
Open Compass, paste exactly this and click **Connect**:
```
mongodb://127.0.0.1:27017
```
If it connects, the server is running. ("Connection refused" = server not
installed or not started.)

## Step 3 — Set up the project (one time)
In a terminal inside the `SecureAuth` folder:
```bash
cp server/.env.example server/.env   # Windows PowerShell: Copy-Item server/.env.example server/.env
npm run install:all
```
The `.env` already contains `MONGODB_URI=mongodb://127.0.0.1:27017/secureauth`.
Do not edit `env.js`. No credential to add.

## Step 4 — Run the real site
```bash
npm run dev
```
NOT `dev:demo` (that is the temporary fake database Compass cannot see).
Terminal should say: `[db] connected to secureauth`.
Open http://127.0.0.1:5173

## Step 5 — Demo Part 1
1. Red card → **Try vulnerable register** → password `123456` → accepted.
2. Compass → refresh → `secureauth` database → `vulnerable_users` →
   see `passwordHash: e10adc3949ba59abbe56e057f20f883e` (MD5 of 123456).
3. Log out on the site, try wrong passwords many times → never blocked.
