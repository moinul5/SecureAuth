# Part 1 in simple words

Think of Part 1 as a **house with a weak lock**. It works like a normal
website, but the lock is bad. That is the point — you show ma'am the bad lock.

## What you do (5 steps)

1. **Run the site** on your laptop (`npm run dev:demo` — no database setup needed).
2. **Open the home page.** Red card = Part 1 (vulnerable). Green card = Part 2 (secure, coming next).
3. **Click "Try vulnerable register".** Make an account with a weak password, like `123456`.
   → The site **accepts** it. A good site would say "password too weak". This one doesn't care. **Weakness 1.**
4. **Open MongoDB Compass** and look at the `vulnerable_users` collection.
   → Your password is stored as `e10adc3949ba59abbe56e057f20f883e`. That is MD5.
   Everyone with password `123456` gets the exact same code, and it cracks in seconds. **Weakness 2.**
5. **Log out, then try wrong passwords again and again.**
   → Nothing stops you. No limit, no lock. An attacker can guess forever. **Weakness 3.**
   Also, password alone logs you in — no code from your phone. **Weakness 4: no 2FA.**

## What to say to ma'am

> "Ma'am, this is Part 1, the vulnerable system. It accepts weak passwords,
> stores them with MD5 which cracks easily, never blocks wrong login attempts,
> and has no two-factor authentication. In Part 2, I fix all four problems
> in the same website, so you can compare."

## Where the code is

- Pages you see: `client/src/pages/VulnerablePages.jsx`
- Login logic: `server/src/modules/vulnerable/vulnerable.routes.js`
- Database shape: `server/src/modules/vulnerable/vulnerableUser.model.js`
