import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LifeBuoy, Mail, Menu, MessageCircle, Moon, Phone, Sun, X } from 'lucide-react';
import { useZen } from '../context/ZenContext';
import Logo from './Logo';
import { Button } from './ui';
import { useTheme } from '../context/ThemeContext';
import { useSite } from '../context/SiteContext';
import { cx } from '../utils/format';

export const NAV = [
  { label: 'About', to: '/about', children: [{ label: 'About CENIZAS', to: '/about' }, { label: 'The Birth of CENIZAS', to: '/brand-story' }] },
  { label: 'Meet Zen', to: '/meet-zen' },
  { label: 'Services & Products', to: '/services', children: [{ label: 'All Services', to: '/services' }, { label: 'All Products', to: '/products' }, { label: 'CENIVA', to: '/products/ceniva' }, { label: 'REP-STACK', to: '/products/rep-stack' }, { label: 'Cenizas CRM', to: '/products/cenizas-crm' }] },
  { label: 'Case Studies', to: '/case-studies' },
  { label: 'Insights', to: '/insights' },
  { label: 'Events', to: '/events' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Careers', to: '/careers' },
  { label: 'Contact', to: '/contact' },
];

function ThemeToggle({ className }) {
  const { theme, toggle } = useTheme();
  return (
    <button type="button" onClick={toggle} className={cx('grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition hover:border-brand hover:text-brand2', className)} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [overDark, setOverDark] = useState(true);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const { pathname } = useLocation();
  const { settings } = useSite();
  const zen = useZen();
  const contact = settings?.contact || {};
  const announcement = settings?.announcement?.enabled && settings.announcement.text;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setOpen(false); setExpanded(null); }, [pathname]);
  // Heroes are always dark; when the bar is transparent, match whatever section sits beneath it.
  useEffect(() => {
    const check = () => {
      const under = document.elementsFromPoint(window.innerWidth / 2, 90).find((el) => !el.closest('header'));
      setOverDark(!!under?.closest('.dark'));
    };
    check();
    const timers = [150, 600, 1500].map((t) => setTimeout(check, t));
    window.addEventListener('scroll', check, { passive: true });
    return () => { timers.forEach(clearTimeout); window.removeEventListener('scroll', check); };
  }, [pathname]);
  const transparent = !scrolled && !open;
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; if (open) window.__lenis?.stop(); else window.__lenis?.start(); return () => { document.body.style.overflow = ''; window.__lenis?.start(); }; }, [open]);

  const linkCls = ({ isActive }) => cx('relative whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-colors 2xl:px-3.5', isActive ? 'text-ink' : 'text-muted hover:text-ink');

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {announcement && (
        <div className="bg-brand px-4 py-2 text-center text-xs font-medium text-white">
          {settings.announcement.link ? <a href={settings.announcement.link} className="underline-offset-2 hover:underline">{announcement}</a> : announcement}
        </div>
      )}
      <AnimatePresence initial={false}>
        {transparent && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }} className={cx('hidden overflow-hidden border-b backdrop-blur lg:block', overDark ? 'dark border-white/10 bg-black/30' : 'border-line bg-card/70')}>
            <div className="container-x flex h-10 items-center gap-7 text-xs text-muted">
              {contact.phone && <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-2 transition hover:text-ink"><Phone className="h-3.5 w-3.5 text-brand" />{contact.phone}</a>}
              {contact.contactEmail && <a href={`mailto:${contact.contactEmail}`} className="inline-flex items-center gap-2 transition hover:text-ink"><Mail className="h-3.5 w-3.5 text-brand" />{contact.contactEmail}</a>}
              <span className="ml-auto inline-flex items-center gap-6">
                <Link to="/support" className="inline-flex items-center gap-2 transition hover:text-ink"><LifeBuoy className="h-3.5 w-3.5 text-brand" />Support</Link>
                {zen?.setOpen && <button type="button" onClick={() => zen.setOpen(true)} className="inline-flex items-center gap-2 transition hover:text-ink"><MessageCircle className="h-3.5 w-3.5 text-brand" />Ask Zen</button>}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className={cx('transition-all duration-500', transparent ? cx('border-b border-transparent py-5', overDark && 'dark') : 'glass border-x-0 border-t-0 py-3')}>
        <nav className="container-x flex items-center justify-between gap-4" aria-label="Main">
          <Logo onDark={transparent && overDark} size="h-9 sm:h-11" />
          <ul className="hidden items-center xl:flex">
            {NAV.map((item) => (
              <li key={item.label} className="group relative">
                <NavLink to={item.to} end={item.to === '/'} className={linkCls}>
                  {({ isActive }) => (
                    <span className="inline-flex items-center gap-1">
                      {item.label}
                      {item.children && <ChevronDown className="h-3 w-3 opacity-60 transition group-hover:rotate-180" aria-hidden="true" />}
                      {isActive && <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand" />}
                    </span>
                  )}
                </NavLink>
                {item.children && (
                  <div className="invisible absolute left-1/2 top-full z-10 -translate-x-1/2 pt-3 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    <ul className="min-w-56 rounded-2xl border border-line bg-card p-2 shadow-soft">
                      {item.children.map((c) => (
                        <li key={c.to}><Link to={c.to} className="block rounded-xl px-4 py-2.5 text-sm text-muted transition hover:bg-brand/10 hover:text-ink">{c.label}</Link></li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden sm:grid" />
            <span className="hidden sm:block"><Button to="/book-a-demo" size="sm">Book a Demo</Button></span>
            <button type="button" onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink xl:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-nav">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div id="mobile-nav" data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-x-0 bottom-0 top-[64px] z-40 overflow-y-auto bg-bg/98 backdrop-blur-xl xl:hidden">
            <motion.ul initial={{ y: 12 }} animate={{ y: 0 }} className="container-x divide-y divide-line py-4">
              {NAV.map((item) => (
                <li key={item.label}>
                  {item.children ? (
                    <>
                      <button type="button" onClick={() => setExpanded(expanded === item.label ? null : item.label)} className="flex w-full items-center justify-between py-4 font-display text-2xl font-medium" aria-expanded={expanded === item.label}>
                        {item.label}<ChevronDown className={cx('h-5 w-5 transition', expanded === item.label && 'rotate-180 text-brand')} />
                      </button>
                      {expanded === item.label && (
                        <ul className="pb-4 pl-4">
                          {item.children.map((c) => <li key={c.to}><Link to={c.to} className="block py-2.5 text-lg text-muted hover:text-ink">{c.label}</Link></li>)}
                        </ul>
                      )}
                    </>
                  ) : (
                    <NavLink to={item.to} className={({ isActive }) => cx('block py-4 font-display text-2xl font-medium', isActive && 'text-brand')}>{item.label}</NavLink>
                  )}
                </li>
              ))}
            </motion.ul>
            <div className="container-x flex items-center gap-3 pb-10">
              <Button to="/book-a-demo" className="flex-1">Book a Demo</Button>
              <ThemeToggle className="h-12 w-12" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
