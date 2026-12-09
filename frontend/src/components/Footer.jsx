import { openCookieSettings } from './CookieConsent';
import { Link } from 'react-router-dom';
import { ArrowUp, Mail, MapPin, Phone } from 'lucide-react';
import { BrandMark } from './Logo';
import { SocialLinks } from './SocialIcons';
import { useSite } from '../context/SiteContext';
import { telHref } from '../utils/format';

const COLUMNS = [
  { title: 'Company', links: [['About Us', '/about'], ['Meet Zen', '/meet-zen'], ['Brand Story', '/brand-story'], ['Careers', '/careers'], ['Gallery', '/gallery'], ['Events', '/events']] },
  { title: 'Services', links: [['Custom Software', '/services/custom-software-development'], ['SaaS Development', '/services/saas-product-development'], ['CRM, ERP & HRMS', '/services/crm-erp-hrms'], ['AI & Automation', '/services/ai-automation'], ['Web & Mobile Apps', '/services/web-mobile-applications'], ['Cloud & Support', '/services/cloud-support']] },
  { title: 'Products', links: [['CENIVA', '/products/ceniva'], ['REP-STACK', '/products/rep-stack'], ['Cenizas CRM', '/products/cenizas-crm']] },
  { title: 'Resources', links: [['Case Studies', '/case-studies'], ['Insights', '/insights'], ['Book a Demo', '/book-a-demo'], ['Support', '/support']] },
];

export default function Footer() {
  const { settings } = useSite();
  const c = settings?.contact || {};
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg2">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,106,0,0.1),transparent)] scale-125" aria-hidden="true" />
      <div className="container-x relative grid gap-12 py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Link to="/" aria-label="CENIZAS home — Empowering ideas. Building futures." className="inline-block [--cz-bg:var(--bg2)]"><BrandMark variant="full" className="block w-[17.5rem] max-w-full [&_svg]:h-auto [&_svg]:w-full" /></Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
            {settings?.legalName || 'CENIZAS AI Technology Pvt. Ltd.'} — intelligent software, SaaS platforms and AI solutions that help businesses grow, innovate and operate smarter.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            {c.phone && <li><a href={telHref(c.phone)} className="inline-flex items-center gap-3 text-muted transition hover:text-ink"><Phone className="h-4 w-4 text-brand" /> {c.phone}</a></li>}
            {c.generalEmail && <li><a href={`mailto:${c.generalEmail}`} className="inline-flex items-center gap-3 text-muted transition hover:text-ink"><Mail className="h-4 w-4 text-brand" /> <span><span className="text-xs uppercase tracking-wider text-muted">General</span> {c.generalEmail}</span></a></li>}
            {c.contactEmail && <li><a href={`mailto:${c.contactEmail}`} className="inline-flex items-center gap-3 text-muted transition hover:text-ink"><Mail className="h-4 w-4 text-brand" /> <span><span className="text-xs uppercase tracking-wider text-muted">Contact</span> {c.contactEmail}</span></a></li>}
            {c.supportEmail && <li><a href={`mailto:${c.supportEmail}`} className="inline-flex items-center gap-3 text-muted transition hover:text-ink"><Mail className="h-4 w-4 text-brand" /> <span><span className="text-xs uppercase tracking-wider text-muted">Support</span> {c.supportEmail}</span></a></li>}
            {c.address && <li className="flex items-start gap-3 text-muted"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> <span className="whitespace-pre-line">{c.address}</span></li>}
          </ul>
          <SocialLinks social={settings?.social} className="mt-8" />
        </div>
        <nav className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8" aria-label="Footer">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="mb-5 font-display text-sm font-semibold uppercase tracking-[0.18em] text-ink">{col.title}</h2>
              <ul className="space-y-3">
                {col.links.map(([label, to]) => <li key={to}><Link to={to} className="text-sm text-muted transition hover:text-brand2">{label}</Link></li>)}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-xs text-muted sm:flex-row">
          <p>© {year} {settings?.legalName || 'CENIZAS AI Technology Pvt. Ltd.'} All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-ink">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-ink">Terms &amp; Conditions</Link>
            <button type="button" onClick={openCookieSettings} className="hover:text-ink">Cookie settings</button>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 transition hover:border-brand hover:text-ink">
              Back to top <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
