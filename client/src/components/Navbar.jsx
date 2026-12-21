import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  const linkCls = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z" />
              <path d="m9 11.5 2 2 4-4" />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Secure<span className="text-emerald-600">Auth</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          <NavLink to="/" end className={linkCls}>Overview</NavLink>
          <NavLink to="/vulnerable/login" className={linkCls}>Vulnerable System</NavLink>
          <span className="hidden rounded-md px-3 py-2 text-sm font-medium text-slate-400 sm:block" title="Under development">
            Secure System
          </span>
        </nav>
      </div>
    </header>
  );
}
