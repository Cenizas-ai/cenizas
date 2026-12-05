import { Building2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import ContactForm from '../components/ContactForm';
import { PageHero } from '../components/blocks';
import { Button, Reveal, Section } from '../components/ui';
import { SocialLinks } from '../components/SocialIcons';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../hooks/useSeo';
import { telHref } from '../utils/format';

export default function Contact() {
  const { settings } = useSite();
  const c = settings?.contact || {};
  useSeo({ title: 'Contact', description: 'Get in touch with CENIZAS AI Technology Pvt. Ltd. — have a project in mind or looking for the right technology partner? Talk to our team.' });
  const rows = [
    { icon: Building2, label: 'Company', value: settings?.legalName || 'CENIZAS AI Technology Pvt. Ltd.' },
    c.phone && { icon: Phone, label: 'Phone', value: c.phone, href: telHref(c.phone) },
    c.contactEmail && { icon: Mail, label: 'Email', value: c.contactEmail, href: `mailto:${c.contactEmail}` },
    c.generalEmail && { icon: Mail, label: 'General enquiries', value: c.generalEmail, href: `mailto:${c.generalEmail}` },
    c.address && { icon: MapPin, label: 'Office', value: c.address },
    c.businessHours && { icon: Clock, label: 'Hours', value: c.businessHours },
  ].filter(Boolean);

  return (
    <>
      <PageHero eyebrow="Contact" title={<>Let&apos;s Start a <span className="text-gradient">Conversation.</span></>} description="Have a project in mind or looking for the right technology partner? Get in touch with our team. We'd love to understand your requirements and explore how we can help." compact />
      <Section className="pt-16">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <aside className="space-y-4 lg:col-span-4">
            {rows.map(({ icon: I, label, value, href }) => (
              <Reveal key={label} className="card flex items-start gap-4 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><I className="h-5 w-5" /></span>
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
                  {href ? <a href={href} className="mt-1 block break-words font-medium hover:text-brand2">{value}</a> : <p className="mt-1 whitespace-pre-line font-medium">{value}</p>}
                </div>
              </Reveal>
            ))}
            <SocialLinks social={settings?.social} className="pt-2" />
            <Reveal className="card overflow-hidden p-6">
              <p className="font-display text-lg font-semibold">Prefer a scheduled call?</p>
              <p className="mt-2 text-sm text-muted">Pick a time that suits you and our team will confirm the meeting.</p>
              <Button to="/book-a-demo" size="sm" className="mt-5" icon>Book a Meeting</Button>
            </Reveal>
          </aside>
          <Reveal className="card p-6 sm:p-10 lg:col-span-8">
            <h2 className="h-display text-3xl">Send us a message</h2>
            <p className="mb-8 mt-2 text-muted">Fields marked * are required.</p>
            <ContactForm source="contact" />
          </Reveal>
        </div>
        {c.mapEmbedUrl && (
          <div className="container-x mt-10">
            <iframe title="CENIZAS office location" src={c.mapEmbedUrl} className="h-96 w-full rounded-3xl border border-line" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        )}
      </Section>
    </>
  );
}
