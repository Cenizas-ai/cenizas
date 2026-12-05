import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarClock, GraduationCap } from 'lucide-react';
import { CheckList, PageHero } from '../components/blocks';
import { Badge, Button, ErrorState, PageLoader, Reveal, Section } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { fmtDate, paragraphs } from '../utils/format';
import { ApplicationForm, JobMeta } from './Careers';
import NotFound from './NotFound';

export default function CareerDetail() {
  const { slug } = useParams();
  const { data: job, loading, error, reload } = useFetch(`/careers/${slug}`);
  useSeo({
    title: job && `${job.title} — Careers`, description: job?.description?.slice(0, 160),
    jsonLd: job && { '@context': 'https://schema.org', '@type': 'JobPosting', title: job.title, description: job.description, datePosted: job.createdAt, validThrough: job.deadline, employmentType: job.employmentType?.toUpperCase().replace('-', '_'), hiringOrganization: { '@type': 'Organization', name: 'CENIZAS AI Technology Pvt. Ltd.' }, jobLocation: { '@type': 'Place', address: job.location } },
  });
  if (loading && !job) return <PageLoader />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <div className="container-x pt-40"><ErrorState error={error} onRetry={reload} /></div>;
  const open = job.isOpen !== false;

  return (
    <>
      <PageHero eyebrow={job.department} title={job.title} compact>
        <JobMeta job={job} />
      </PageHero>
      <Section>
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-7">
            <Link to="/careers" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> All openings</Link>
            {job.description && <div className="space-y-4 text-lg leading-relaxed text-muted">{paragraphs(job.description).map((p, i) => <p key={i}>{p}</p>)}</div>}
            {job.responsibilities?.length > 0 && <div><h2 className="text-2xl font-semibold">Responsibilities</h2><CheckList items={job.responsibilities} cols={1} className="mt-5" /></div>}
            {job.skills?.length > 0 && <div><h2 className="text-2xl font-semibold">Required skills</h2><div className="mt-5 flex flex-wrap gap-2">{job.skills.map((s) => <Badge key={s}>{s}</Badge>)}</div></div>}
          </div>
          <aside className="lg:col-span-5">
            <div className="card sticky top-28 space-y-4 p-6">
              {job.experience && <p className="flex items-center gap-3"><GraduationCap className="h-5 w-5 text-brand" /> Experience: <strong>{job.experience}</strong></p>}
              {job.deadline && <p className="flex items-center gap-3"><CalendarClock className="h-5 w-5 text-brand" /> Apply by <strong>{fmtDate(job.deadline, { day: 'numeric', month: 'long', year: 'numeric' })}</strong></p>}
              {!open && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">Applications for this role have closed.</p>}
              {open && <Button href="#apply-form" icon className="w-full justify-center">Apply now</Button>}
            </div>
          </aside>
        </div>
      </Section>
      {open && (
        <Section id="apply-form" className="bg-bg2 scroll-mt-20">
          <div className="container-x max-w-4xl">
            <h2 className="h-display text-3xl sm:text-4xl">Apply for {job.title}</h2>
            <Reveal className="card mt-10 p-6 sm:p-10"><ApplicationForm jobs={[job]} defaultJob={job} /></Reveal>
          </div>
        </Section>
      )}
    </>
  );
}
