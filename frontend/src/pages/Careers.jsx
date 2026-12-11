import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Briefcase, Clock, FileUp, MapPin } from 'lucide-react';
import { CTASection, PageHero, Steps } from '../components/blocks';
import { Field, FormAlert, FormSuccess, Honeypot, useForm, validateFields } from '../components/forms';
import { Badge, Button, EmptyState, ErrorState, Icon, Reveal, Section, SectionHeading, Skeleton } from '../components/ui';
import { useSite } from '../context/SiteContext';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { api } from '../services/api';
import { fmtBytes, fmtDate, paragraphs } from '../utils/format';

const RULES = {
  fullName: { required: true, min: 2, label: 'Full name' },
  email: { required: true, email: true, label: 'Email' },
  phone: { required: true, phone: true, label: 'Phone' },
  position: { required: true, label: 'Position' },
  linkedinUrl: { url: true },
  portfolioUrl: { url: true },
  message: { max: 3000 },
};
const RESUME_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

export function ApplicationForm({ jobs = [], defaultJob }) {
  const fileRef = useRef(null);
  const f = useForm({ fullName: '', email: '', phone: '', position: defaultJob?.title || '', career: defaultJob?._id || '', experience: '', linkedinUrl: '', portfolioUrl: '', message: '', website: '', resume: null }, RULES);
  const positions = [...jobs.map((j) => j.title), 'General Application'];

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!RESUME_TYPES.includes(file.type)) { f.setErrors((x) => ({ ...x, resume: 'Resume must be a PDF or Word document' })); e.target.value = ''; return; }
    if (file.size > 4 * 1024 * 1024) { f.setErrors((x) => ({ ...x, resume: 'Resume must be 4 MB or smaller' })); e.target.value = ''; return; }
    f.set('resume', file);
  };

  if (f.status.state === 'success') {
    return <FormSuccess title="Application received">Thank you for applying. We&apos;ve emailed you a confirmation, and our team will be in touch if there&apos;s a match.</FormSuccess>;
  }

  return (
    <form
      noValidate
      className="relative grid gap-5 sm:grid-cols-2"
      onSubmit={(e) => {
        if (!f.values.resume) { e.preventDefault(); f.setErrors({ ...validateFields(f.values, RULES), resume: 'Please attach your resume' }); f.setStatus({ state: 'error', message: 'Please correct the highlighted fields.' }); return; }
        f.submit(async (v) => {
          const fd = new FormData();
          const job = jobs.find((j) => j.title === v.position);
          Object.entries({ ...v, career: job?._id || '' }).forEach(([k, val]) => { if (k !== 'resume' && val) fd.append(k, val); });
          fd.append('resume', v.resume);
          await api('/applications', { method: 'POST', body: fd });
        })(e);
      }}
    >
      <Honeypot value={f.values.website} onChange={(v) => f.set('website', v)} />
      <Field label="Full Name" required autoComplete="name" {...f.bind('fullName')} />
      <Field label="Email" required type="email" autoComplete="email" {...f.bind('email')} />
      <Field label="Phone" required type="tel" autoComplete="tel" {...f.bind('phone')} />
      <Field as="select" label="Position" required options={positions} {...f.bind('position')} />
      <Field label="Experience" placeholder="e.g. 2 years, Fresher" {...f.bind('experience')} />
      <Field label="LinkedIn URL" type="url" placeholder="https://linkedin.com/in/…" {...f.bind('linkedinUrl')} />
      <Field label="Portfolio URL" type="url" placeholder="https://…" className="sm:col-span-2" {...f.bind('portfolioUrl')} />
      <Field label="Resume" required error={f.errors.resume} hint="PDF or Word, max 4 MB" className="sm:col-span-2">
        <button type="button" onClick={() => fileRef.current?.click()} aria-invalid={f.errors.resume ? 'true' : undefined} className="field flex items-center gap-3 border-dashed py-5 text-left">
          <FileUp className="h-5 w-5 text-brand" />
          {f.values.resume ? <span className="truncate">{f.values.resume.name} <span className="text-muted">({fmtBytes(f.values.resume.size)})</span></span> : <span className="text-muted">Click to upload your resume</span>}
        </button>
        <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={onFile} tabIndex={-1} aria-label="Resume file" />
      </Field>
      <Field as="textarea" label="Additional Message" className="sm:col-span-2" {...f.bind('message')} />
      <div className="space-y-4 sm:col-span-2">
        <FormAlert status={f.status} />
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-xs text-muted">Your resume is stored securely and only accessible to our hiring team.</p>
          <Button type="submit" loading={f.status.state === 'loading'} className="w-full sm:w-auto">Submit Application</Button>
        </div>
      </div>
    </form>
  );
}

export function JobMeta({ job }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
      <span className="flex items-center gap-1.5"><Briefcase className="h-4 w-4 text-brand" />{job.department}</span>
      <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-brand" />{job.employmentType}</span>
      <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-brand" />{job.location}</span>
    </div>
  );
}

export default function Careers() {
  const { company } = useSite();
  const { data, loading, error, reload } = useFetch('/careers', { params: { limit: 50 } });
  const jobs = (data?.items || []).filter((j) => j.isOpen !== false);
  useSeo({ title: 'Careers', description: 'Build the future with CENIZAS. Explore current openings and submit your resume.' });
  const why = company?.whyWorkWithUs || [];
  const process = company?.applicationProcess || [];

  return (
    <>
      <PageHero eyebrow="Careers" title={<>Build the Future <span className="text-gradient">With Us.</span></>} description="Join a team that believes in innovation, collaboration, and building technology that makes a difference.">
        <div className="flex flex-col gap-3 sm:flex-row"><Button href="#openings" icon>View Openings</Button><Button href="#apply" variant="secondary">Submit Your Resume</Button></div>
      </PageHero>

      {why.length > 0 && (
        <Section>
          <div className="container-x">
            <SectionHeading eyebrow="Why work with us" title="Do the best work of your career." />
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {why.map((w, i) => (
                <Reveal key={w.title} delay={i * 0.06} className="card card-glow p-7">
                  <Icon name={['Rocket', 'Cpu', 'Target', 'Users'][i % 4]} className="h-7 w-7 text-brand" />
                  <h3 className="mt-6 text-lg font-semibold">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{w.description}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </Section>
      )}

      {company?.cultureText && (
        <Section className="bg-bg2">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <p className="eyebrow lg:col-span-4">Company culture</p>
            <Reveal className="space-y-5 text-2xl leading-relaxed text-ink lg:col-span-8">{paragraphs(company.cultureText).map((p, i) => <p key={i}>{p}</p>)}</Reveal>
          </div>
        </Section>
      )}

      <Section id="openings" className="scroll-mt-20">
        <div className="container-x">
          <SectionHeading eyebrow="Career opportunities" title="Current openings" />
          <div className="mt-12 space-y-4">
            {loading && !jobs.length && <><Skeleton className="h-32" /><Skeleton className="h-32" /></>}
            {error && <ErrorState error={error} onRetry={reload} />}
            {!loading && !error && !jobs.length && (
              <EmptyState title="No open positions right now" icon="Briefcase">We&apos;re always happy to hear from talented people. Submit your resume below and we&apos;ll reach out when a suitable role opens.</EmptyState>
            )}
            {jobs.map((j, i) => (
              <Reveal key={j._id} delay={i * 0.04}>
                <Link to={`/careers/${j.slug}`} className="card card-glow group flex flex-col gap-5 p-7 transition hover:bg-card2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-xl font-semibold group-hover:text-brand2">{j.title}</h3>
                    <div className="mt-3"><JobMeta job={j} /></div>
                  </div>
                  <div className="flex items-center gap-4">
                    {j.deadline && <Badge>Apply by {fmtDate(j.deadline)}</Badge>}
                    <span className="grid h-11 w-11 place-items-center rounded-full border border-line transition group-hover:border-brand group-hover:bg-brand group-hover:text-white"><ArrowUpRight className="h-4 w-4" /></span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {process.length > 0 && (
        <Section className="bg-bg2">
          <div className="container-x">
            <SectionHeading eyebrow="Application process" title="What happens after you apply." />
            <div className="mt-12"><Steps steps={process} /></div>
          </div>
        </Section>
      )}

      <Section id="apply" className="scroll-mt-20">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4"><SectionHeading eyebrow="Submit your resume" title="Apply now.">Apply for an open role, or send a general application for future opportunities.</SectionHeading></div>
          <Reveal className="card p-6 sm:p-10 lg:col-span-8"><ApplicationForm jobs={jobs} /></Reveal>
        </div>
      </Section>
      <CTASection title="Questions about working at CENIZAS?" description="Reach out to our team — we'd love to hear from you." primary={{ label: 'Contact Us', to: '/contact' }} secondary={null} />
    </>
  );
}
