import { CalendarCheck, Mail, ShieldCheck } from 'lucide-react';
import BookingCalendar from '../components/BookingCalendar';
import { SERVICE_OPTIONS } from '../components/ContactForm';
import { Field, FormAlert, FormSuccess, Honeypot, useForm } from '../components/forms';
import { PageHero } from '../components/blocks';
import { Button, Reveal, Section } from '../components/ui';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../hooks/useSeo';
import { api } from '../services/api';
import { fmtDate, fmtTime12 } from '../utils/format';

const PURPOSES = ['Product demo', 'Discuss a new project', 'Consultation', 'Partnership', 'Other'];
const RULES = {
  fullName: { required: true, min: 2, label: 'Full name' },
  email: { required: true, email: true, label: 'Business email' },
  phone: { required: true, phone: true, label: 'Phone number' },
  purpose: { required: true, label: 'Meeting purpose' },
  date: { required: true, label: 'Preferred date' },
  time: { required: true, label: 'Preferred time' },
  notes: { max: 2000 },
};

export default function BookDemo() {
  const { settings } = useSite();
  const booking = settings?.booking || {};
  const f = useForm({ fullName: '', email: '', phone: '', company: '', purpose: '', interest: '', date: '', time: '', notes: '', website: '' }, RULES);
  useSeo({ title: 'Book a Demo', description: 'Schedule a meeting with CENIZAS to discuss your business requirements, explore our products, or understand how we can help.' });

  const result = f.status.state === 'success' ? f.status.message : null;

  return (
    <>
      <PageHero eyebrow="Book a demo" title={<>Let&apos;s Discuss Your <span className="text-gradient">Next Big Idea.</span></>} description="Schedule a meeting with our team to discuss your business requirements, explore our products, or understand how CENIZAS can help you." compact />
      <Section className="pt-16">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <aside className="space-y-4 lg:col-span-4">
            {[
              { icon: CalendarCheck, t: 'Pick a time that suits you', d: 'Choose from the slots our team has available.' },
              { icon: ShieldCheck, t: 'We confirm every request', d: 'Your slot is held while our team reviews it. We email you to confirm.' },
              { icon: Mail, t: 'Manage your booking', d: 'Reschedule or cancel anytime from the link in your email.' },
            ].map(({ icon: I, t, d }) => (
              <Reveal key={t} className="card flex gap-4 p-6">
                <I className="h-6 w-6 shrink-0 text-brand" />
                <div><p className="font-semibold">{t}</p><p className="mt-1 text-sm text-muted">{d}</p></div>
              </Reveal>
            ))}
          </aside>
          <Reveal className="card p-6 sm:p-10 lg:col-span-8">
            {booking.enabled === false ? (
              <div className="py-10 text-center">
                <h2 className="text-2xl font-semibold">Online booking is currently unavailable</h2>
                <p className="mt-3 text-muted">Please send us a message and we&apos;ll arrange a time with you.</p>
                <Button to="/contact" className="mt-6" icon>Contact Us</Button>
              </div>
            ) : result ? (
              <FormSuccess
                title="Meeting request received"
                action={<Button to="/" variant="secondary" size="sm">Back to home</Button>}
              >
                <p>Your reference is <strong className="text-ink">{result.reference}</strong>.</p>
                <p className="mt-2">You requested <strong className="text-ink">{fmtDate(result.date, { weekday: 'long', day: 'numeric', month: 'long' })} at {fmtTime12(result.time)} IST</strong>. This slot is held for you while our team reviews the request — we&apos;ll email you to confirm. Your email also contains a link to reschedule or cancel.</p>
              </FormSuccess>
            ) : (
              <form
                noValidate
                className="relative space-y-8"
                onSubmit={f.submit(async (v) => {
                  const r = await api('/appointments', { method: 'POST', body: v });
                  return r;
                })}
              >
                <Honeypot value={f.values.website} onChange={(v) => f.set('website', v)} />
                <fieldset>
                  <legend className="mb-5 font-display text-xl font-semibold">1. Choose a date and time</legend>
                  <BookingCalendar booking={booking} date={f.values.date} time={f.values.time} onDate={(d) => f.set('date', d)} onTime={(t) => f.set('time', t)} error={f.errors.date || f.errors.time} />
                </fieldset>
                <fieldset className="grid gap-5 sm:grid-cols-2">
                  <legend className="mb-5 font-display text-xl font-semibold">2. Your details</legend>
                  <Field label="Full Name" required autoComplete="name" {...f.bind('fullName')} />
                  <Field label="Business Email" required type="email" autoComplete="email" {...f.bind('email')} />
                  <Field label="Phone Number" required type="tel" autoComplete="tel" {...f.bind('phone')} />
                  <Field label="Company Name" autoComplete="organization" {...f.bind('company')} />
                  <Field as="select" label="Meeting Purpose" required options={PURPOSES} {...f.bind('purpose')} />
                  <Field as="select" label="Interested Service / Product" options={SERVICE_OPTIONS} {...f.bind('interest')} />
                  <Field as="textarea" label="Additional Notes" className="sm:col-span-2" rows={4} {...f.bind('notes')} />
                </fieldset>
                <FormAlert status={f.status} />
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <p className="text-xs text-muted">Requests are confirmed by our team by email.</p>
                  <Button type="submit" loading={f.status.state === 'loading'} className="w-full sm:w-auto">Request Meeting</Button>
                </div>
              </form>
            )}
          </Reveal>
        </div>
      </Section>
    </>
  );
}
