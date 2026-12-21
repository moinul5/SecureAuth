import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';

// System A (vulnerable) pages. The secure system will reuse this layout,
// so the comparison between the two stays fair.

function Shell({ title, subtitle, children }) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-sm">
        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
          System A — Vulnerable
        </span>
        <h1 className="mt-4 text-2xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        {children}
      </div>
      <p className="mt-4 text-center text-xs leading-relaxed text-slate-400">
        This system is intentionally weak: MD5 password storage, no password policy,
        no login limit, no two-factor authentication.
      </p>
    </main>
  );
}

const labelCls = 'mb-1.5 block text-sm font-medium text-slate-700';
const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100';
const btnCls =
  'w-full rounded-lg bg-rose-600 px-4 py-2.5 font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50';

function AuthForm({ mode }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post(`/api/vulnerable/${mode}`, form);
      navigate('/vulnerable/profile');
    } catch (err) {
      setError(err.response?.data?.error ?? 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <Shell
      title={isRegister ? 'Create account' : 'Welcome back'}
      subtitle={
        isRegister
          ? 'Register on the vulnerable system. Even a weak password will be accepted.'
          : 'Log in to the vulnerable system.'
      }
    >
      <form onSubmit={submit} className="mt-6 space-y-4">
        {isRegister && (
          <div>
            <label htmlFor="username" className={labelCls}>Username</label>
            <input id="username" className={inputCls} placeholder="e.g. moinul" value={form.username} onChange={set('username')} autoComplete="username" required />
          </div>
        )}
        <div>
          <label htmlFor="email" className={labelCls}>Email</label>
          <input id="email" className={inputCls} type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} autoComplete="email" required />
        </div>
        <div>
          <label htmlFor="password" className={labelCls}>Password</label>
          <div className="relative">
            <input
              id="password"
              className={`${inputCls} pr-16`}
              type={showPassword ? 'text' : 'password'}
              placeholder={isRegister ? 'Try a weak one, e.g. 123456' : 'Your password'}
              value={form.password}
              onChange={set('password')}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-sm font-medium text-slate-400 hover:text-slate-600"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-rose-100">{error}</p>}
        <button className={btnCls} disabled={busy}>
          {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">
        {isRegister ? (
          <>Already have an account? <Link className="font-medium text-rose-600 hover:underline" to="/vulnerable/login">Log in</Link></>
        ) : (
          <>No account yet? <Link className="font-medium text-rose-600 hover:underline" to="/vulnerable/register">Create one</Link></>
        )}
      </p>
    </Shell>
  );
}

export const VulnerableRegister = () => <AuthForm mode="register" />;
export const VulnerableLogin = () => <AuthForm mode="login" />;

export function VulnerableProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/vulnerable/profile')
      .then(({ data }) => setUser(data.user))
      .catch(() => setError('You are not logged in.'));
  }, []);

  async function logout() {
    await api.post('/api/vulnerable/logout').catch(() => {});
    navigate('/vulnerable/login');
  }

  return (
    <Shell title="Profile" subtitle="You are logged in to the vulnerable system.">
      {error && (
        <p className="mt-5 text-sm text-rose-700">
          {error} <Link className="font-medium underline" to="/vulnerable/login">Log in</Link>
        </p>
      )}
      {user && (
        <div className="mt-6 space-y-4">
          <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
            <div className="flex justify-between px-4 py-3">
              <dt className="text-slate-500">Username</dt>
              <dd className="font-medium text-slate-800">{user.username}</dd>
            </div>
            <div className="flex justify-between px-4 py-3">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium text-slate-800">{user.email}</dd>
            </div>
            <div className="flex justify-between px-4 py-3">
              <dt className="text-slate-500">Account created</dt>
              <dd className="font-medium text-slate-800">{new Date(user.createdAt).toLocaleDateString()}</dd>
            </div>
            <div className="flex justify-between px-4 py-3">
              <dt className="text-slate-500">Password storage</dt>
              <dd className="font-medium text-rose-600">MD5, no salt</dd>
            </div>
          </dl>
          <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm leading-relaxed text-rose-800 ring-1 ring-rose-100">
            In the database, this password is stored as a short unsalted MD5 hash.
            Anyone who obtains the database can recover weak passwords almost instantly.
          </p>
          <button className={btnCls} onClick={logout}>Log out</button>
        </div>
      )}
    </Shell>
  );
}
