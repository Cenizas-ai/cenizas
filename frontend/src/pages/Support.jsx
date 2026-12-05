import { useState } from 'react';
import { ChevronDown, LifeBuoy, Mail, Package, Wrench } from 'lucide-react';
import ContactForm from '../components/ContactForm';
import { PageHero } from '../components/blocks';
import { Reveal, Section, SectionHeading } from '../components/ui';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../hooks/useSeo';
import { cx, telHref } from '../utils/format';

const FAQ = [
  ['How do I get help with a CENIZAS product?', 'Email our support team or use the form on this page. Include the product name (CENIVA, REP-STACK or Cenizas CRM), your account or business name, and a short description of the issue.'],
  ['What information should I include in a support request?', 'Tell us what you were trying to do, what happened instead, when it started, and any screenshots or error messages. This helps us resolve your query faster.'],
  ['Can you support an application CENIZAS built for us?', 'Yes. Our cloud and support services include application maintenance and technical support. Contact us with your project details.'],
  ['How do I request a new feature?', 'Send your idea through the support form. Our product team reviews feature requests regularly.'],
  ['How do I book a product demo?', 'Visit the Book a Demo page to choose a time, or request a demo from any product page.'],
  ['How much do your services cost?', 'Pricing depends on your project requirements and scope. Please contact our team for a customised quotation.'],
];

export default function Support() {
  const { settings } = useSite();
  const c = settings?.contact || {};
  const [open, setOpen] = useState(0);
  useSeo({ title: 'Support', description: 'Need assistance with a CENIZAS product or service? Our support team is here to help.' });
  const cards = [
    { icon: LifeBuoy, title: 'General Support', text: 'Questions about your account, services or how to get started — we will point you in the right direction.' },
    { icon: Package, title: 'Product Support', text: 'Help with CENIVA, REP-STACK and Cenizas CRM — setup, usage and troubleshooting.' },
    { icon: Wrench, title: 'Technical Assistance', text: 'Support for applications and infrastructure we have built or maintain for you.' },
  ];

  return (
    <>
      <PageHero eyebrow="Support" title={<>We&apos;re Here <span className="text-gradient">to Help.</span></>} description="Need assistance with a product or service? Our support team is available to help you with your queries and guide you towards the right solution." compact />
      <Section className="pt-16">
        <div className="container-x grid gap-5 md:grid-cols-3">
          {cards.map(({ icon: I, title, text }, i) => (
            <Reveal key={title} delay={i * 0.07} className="card card-glow p-8">
              <I className="h-7 w-7 text-brand" />
              <h2 className="mt-6 text-xl font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </Reveal>
          ))}
        </div>
      </Section>
      <Section className="bg-bg2">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
          </div>
          <div className="space-y-3 lg:col-span-7">
            {FAQ.map(([q, a], i) => (
              <div key={q} className="card overflow-hidden">
                <h3>
                  <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium">
                    {q}<ChevronDown className={cx('h-5 w-5 shrink-0 text-brand transition', open === i && 'rotate-180')} />
                  </button>
                </h3>
                {open === i && <p className="px-6 pb-6 text-muted">{a}</p>}
              </div>
            ))}
          </div>
        </div>
      </Section>
      <Section>
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <SectionHeading eyebrow="Support contact" title="Get in touch." />
            {c.supportEmail && <a href={`mailto:${c.supportEmail}`} className="card mt-8 flex items-center gap-4 p-5 hover:border-brand"><Mail className="h-5 w-5 text-brand" /><span><span className="block text-xs uppercase tracking-wider text-muted">Support email</span>{c.supportEmail}</span></a>}
            {c.phone && <a href={telHref(c.phone)} className="card flex items-center gap-4 p-5 hover:border-brand"><LifeBuoy className="h-5 w-5 text-brand" /><span><span className="block text-xs uppercase tracking-wider text-muted">Phone</span>{c.phone}</span></a>}
          </div>
          <Reveal className="card p-6 sm:p-10 lg:col-span-8">
            <ContactForm source="support" submitLabel="Send Support Request" compact successTitle="Support request received" />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
