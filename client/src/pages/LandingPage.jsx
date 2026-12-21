import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';

const COMPARISON = [
  ['Password storage', 'MD5, no salt', 'Argon2id, unique salt'],
  ['Password policy', 'None — weak passwords accepted', 'Strong policy, common passwords rejected'],
  ['Brute-force protection', 'None — unlimited attempts', 'Rate limiting + account lockout'],
  ['Two-factor authentication', 'Not available', 'TOTP with QR enrollment'],
  ['Security logging', 'None', 'Login events recorded'],
];

const STACK = ['React', 'Node.js', 'Express', 'MongoDB', 'JWT', 'Tailwind CSS'];

function ServerStatus() {
  const [state, setState] = useState('checking');

  useEffect(() => {
    let cancelled = false;
    api
      .get('/api/health')
      .then(() => !cancelled && setState('online'))
      .catch(() => !cancelled && setState('offline'));
    return () => {
      cancelled = true;
    };
  }, []);

  const dot = {
    checking: 'bg-slate-300',
    online: 'bg-emerald-500',
    offline: 'bg-rose-500',
  }[state];
  const label = {
    checking: 'Checking server…',
    online: 'Server online',
    offline: 'Server offline',
  }[state];

  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate-500">
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

function SystemCard({ variant }) {
  const vulnerable = variant === 'vulnerable';
  const accent = vulnerable
    ? { chip: 'bg-rose-50 text-rose-700 ring-rose-200', btn: 'bg-rose-600 hover:bg-rose-500', ghost: 'border-rose-200 text-rose-700 hover:bg-rose-50' }
    : { chip: 'bg-emerald-50 text-emerald-700 ring-emerald-200', btn: 'bg-emerald-600 hover:bg-emerald-500', ghost: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' };

  const points = vulnerable
    ? [
        'Passwords hashed with unsalted MD5',
        'Weak passwords are accepted',
        'No limit on failed login attempts',
        'No two-factor authentication',
      ]
    : [
        'Passwords hashed with Argon2id and a unique salt',
        'Strong password policy enforced',
        'Rate limiting and account lockout',
        'TOTP two-factor authentication',
      ];

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${accent.chip}`}>
        {vulnerable ? 'System A — Vulnerable' : 'System B — Secure'}
      </span>
      <h2 className="mt-4 text-xl font-semibold text-slate-900">
        {vulnerable ? 'Vulnerable Authentication' : 'Secure Authentication'}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
        {vulnerable
          ? 'A deliberately weak implementation that reproduces the common mistakes found in real login systems.'
          : 'The same features rebuilt with modern protections, so the two systems can be compared fairly.'}
      </p>
      <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-600">
        {points.map((p) => (
          <li key={p} className="flex gap-2">
            <span className={vulnerable ? 'text-rose-500' : 'text-emerald-500'} aria-hidden="true">
              {vulnerable ? '✕' : '✓'}
            </span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex gap-3">
        {vulnerable ? (
          <>
            <Link to="/vulnerable/register" className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition ${accent.btn}`}>
              Create account
            </Link>
            <Link to="/vulnerable/login" className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${accent.ghost}`}>
              Log in
            </Link>
          </>
        ) : (
          <span className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-500">
            In development
          </span>
        )}
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <section className="py-14 text-center sm:py-16">
        <p className="text-sm font-semibold tracking-wide text-emerald-600 uppercase">
          Comparative Authentication Security
        </p>
        <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          One login system, built twice — vulnerable and secure
        </h1>
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-500">
          SecureAuth implements the same authentication features in two ways and compares them
          side by side, showing exactly how each protection changes the security of the system.
        </p>
        <div className="mt-6 flex items-center justify-center gap-5">
          <Link to="/vulnerable/register" className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700">
            Try the vulnerable system
          </Link>
          <ServerStatus />
        </div>
      </section>

      <section className="grid gap-5 pb-14 md:grid-cols-2">
        <SystemCard variant="vulnerable" />
        <SystemCard variant="secure" />
      </section>

      <section className="pb-14">
        <h2 className="text-xl font-semibold text-slate-900">Security comparison</h2>
        <p className="mt-1 text-sm text-slate-500">
          Both systems offer the same user features. Only the security implementation differs.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-5 py-3 font-semibold">Feature</th>
                <th className="px-5 py-3 font-semibold text-rose-700">Vulnerable</th>
                <th className="px-5 py-3 font-semibold text-emerald-700">Secure</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map(([feature, weak, strong]) => (
                <tr key={feature} className="border-b border-slate-100 last:border-0">
                  <td className="px-5 py-3 font-medium text-slate-800">{feature}</td>
                  <td className="px-5 py-3 text-slate-500">{weak}</td>
                  <td className="px-5 py-3 text-slate-500">{strong}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="pb-14">
        <h2 className="text-xl font-semibold text-slate-900">Built with</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {STACK.map((tech) => (
            <span key={tech} className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-600">
              {tech}
            </span>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-400">
        SecureAuth — a comparative study of authentication security.
        <br />
        Developed by Moinul Islam · Department of Computer Science &amp; Engineering, United International University
      </footer>
    </main>
  );
}
