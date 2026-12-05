import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Bot, Briefcase, Building2, CalendarCheck, CalendarDays, ExternalLink, FileUser, FolderKanban, FolderOpen, Handshake, Image,
  Inbox, LayoutDashboard, LogOut, Menu, MessagesSquare, Moon, Newspaper, Package, Settings, Sun, UserCheck, UserCog, Users, Wrench, X,
} from 'lucide-react';
import Logo from '../components/Logo';
import { PageLoader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { cx } from '../utils/format';

export const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/appointments', label: 'Demo Bookings', icon: CalendarCheck },
  { to: '/admin/conversations', label: 'Zen Conversations', icon: MessagesSquare },
  { to: '/admin/visitors', label: 'Visitors', icon: UserCheck },
  { to: '/admin/enquiries', label: 'Contact Enquiries', icon: Inbox },
  { section: 'Content' },
  { to: '/admin/company', label: 'Company Profile', icon: Building2 },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/case-studies', label: 'Case Studies', icon: FolderKanban },
  { to: '/admin/clients', label: 'Clients', icon: Handshake },
  { to: '/admin/team', label: 'Team & Employees', icon: Users },
  { to: '/admin/insights', label: 'Insights / Blogs', icon: Newspaper },
  { to: '/admin/events', label: 'Events', icon: CalendarDays },
  { to: '/admin/gallery', label: 'Gallery', icon: Image },
  { section: 'Hiring' },
  { to: '/admin/careers', label: 'Careers', icon: Briefcase },
  { to: '/admin/applications', label: 'Job Applications', icon: FileUser },
  { section: 'System' },
  { to: '/admin/knowledge', label: 'Zen Knowledge Base', icon: Bot },
  { to: '/admin/media', label: 'Media Library', icon: FolderOpen },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
  { to: '/admin/profile', label: 'Admin Profile', icon: UserCog },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);

  const nav = (
    <nav className="flex h-full flex-col" aria-label="Admin">
      <div className="flex items-center justify-between px-5 py-5">
        <Logo to="/admin" />
        <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand2">Admin</span>
      </div>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {ADMIN_NAV.map(({ to, label, icon: I, end, section }) => (section ? <li key={section} className="px-3 pb-1 pt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted/70">{section}</li> : (
          <li key={to}>
            <NavLink to={to} end={end} className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition', isActive ? 'bg-brand text-white' : 'text-muted hover:bg-white/5 hover:text-ink')}>
              <I className="h-4 w-4 shrink-0" />{label}
            </NavLink>
          </li>
        )))}
        <li>
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition hover:bg-red-500/10 hover:text-red-400"><LogOut className="h-4 w-4" />Logout</button>
        </li>
      </ul>
    </nav>
  );

  return (
    <div className="min-h-screen bg-bg">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-bg2 lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-line bg-bg2">
            <button type="button" onClick={() => setOpen(false)} className="absolute right-3 top-5 grid h-9 w-9 place-items-center rounded-full text-muted" aria-label="Close menu"><X className="h-5 w-5" /></button>
            {nav}
          </aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-glass px-4 py-3 backdrop-blur-xl sm:px-8">
          <button type="button" onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full border border-line lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/" target="_blank" className="hidden items-center gap-1.5 rounded-full border border-line px-3 py-2 text-xs text-muted hover:text-ink sm:inline-flex">View website <ExternalLink className="h-3.5 w-3.5" /></Link>
            <button type="button" onClick={toggle} className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:text-ink" aria-label="Toggle theme">{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            <Link to="/admin/profile" className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 text-sm">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-xs font-semibold text-white">{admin?.name?.[0]?.toUpperCase()}</span>
              <span className="hidden sm:inline">{admin?.name}</span>
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
          <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  );
}
