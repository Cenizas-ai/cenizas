import { Send } from 'lucide-react';
import { api } from '../services/api';
import { Button } from './ui';
import { Field, FormAlert, FormSuccess, Honeypot, useForm } from './forms';

export const SERVICE_OPTIONS = [
  'Custom Software Development', 'SaaS Product Development', 'CRM, ERP & HRMS Solutions', 'AI & Intelligent Automation',
  'Web & Mobile Applications', 'Cloud Infrastructure & Support', 'CENIVA', 'REP-STACK', 'Cenizas CRM', 'Other',
];
const BUDGETS = ['Under ₹1 lakh', '₹1 – 5 lakh', '₹5 – 15 lakh', '₹15 lakh +', 'Not sure yet'];

const RULES = {
  fullName: { required: true, min: 2, max: 100, label: 'Full name' },
  email: { required: true, email: true, label: 'Email address' },
  phone: { phone: true },
  message: { required: true, min: 10, max: 4000, label: 'Message' },
};

/**
 * Enquiry form used on Contact, product demo requests, service quotes and Support.
 * source: contact | product-demo | service-quote | support
 */
export default function ContactForm({ source = 'contact', product, service, submitLabel = 'Send Message', compact = false, successTitle }) {
  const f = useForm({ fullName: '', email: '', phone: '', company: '', service: service || product || '', budget: '', message: '', website: '' }, RULES);

  if (f.status.state === 'success') {
    return (
      <FormSuccess
        title={successTitle || 'Thank you — message received'}
        action={<Button variant="secondary" size="sm" onClick={f.reset}>Send another message</Button>}
      >
        Our team will review your {source === 'product-demo' ? 'demo request' : 'message'} and get back to you soon. A copy of the details has been shared with our team.
      </FormSuccess>
    );
  }

  return (
    <form
      noValidate
      onSubmit={f.submit(async (v) => { await api('/enquiries', { method: 'POST', body: { ...v, source, product } }); })}
      className="relative grid gap-5 sm:grid-cols-2"
    >
      <Honeypot value={f.values.website} onChange={(v) => f.set('website', v)} />
      <Field label="Full Name" required autoComplete="name" {...f.bind('fullName')} />
      <Field label="Email Address" required type="email" autoComplete="email" {...f.bind('email')} />
      <Field label="Phone Number" type="tel" autoComplete="tel" {...f.bind('phone')} />
      <Field label="Company Name" autoComplete="organization" {...f.bind('company')} />
      {!product && (
        <Field as="select" label={source === 'support' ? 'Product or Service' : 'Service Interested In'} options={SERVICE_OPTIONS} {...f.bind('service')} className={compact ? 'sm:col-span-2' : ''} />
      )}
      {!compact && source !== 'support' && <Field as="select" label="Project Budget (optional)" options={BUDGETS} {...f.bind('budget')} />}
      <Field as="textarea" label={source === 'support' ? 'How can we help?' : 'Message'} required className="sm:col-span-2" placeholder={source === 'product-demo' ? 'Tell us about your business and what you would like to see in the demo.' : 'Tell us about your project, goals and timeline.'} {...f.bind('message')} />
      <div className="space-y-4 sm:col-span-2">
        <FormAlert status={f.status} />
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-xs text-muted">We use your details only to respond to this enquiry. See our <a href="/privacy-policy" className="underline">Privacy Policy</a>.</p>
          <Button type="submit" loading={f.status.state === 'loading'} className="w-full sm:w-auto">{submitLabel} <Send className="h-4 w-4" /></Button>
        </div>
      </div>
    </form>
  );
}
