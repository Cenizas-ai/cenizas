import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Link2 } from 'lucide-react';
import { SocialIcon } from '../components/SocialIcons';
import { Badge, ErrorState, Img, PageLoader, Section } from '../components/ui';
import { CTASection } from '../components/blocks';
import { useFetch } from '../hooks/useFetch';
import { useSeo } from '../hooks/useSeo';
import { fmtDate } from '../utils/format';
import { renderMarkdown } from '../utils/markdown';
import { InsightCard } from './Insights';
import NotFound from './NotFound';

function Share({ title }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const enc = encodeURIComponent;
  const links = [
    ['linkedin', `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`, 'Share on LinkedIn'],
    ['x', `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title)}`, 'Share on X'],
    ['facebook', `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, 'Share on Facebook'],
  ];
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ } };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm text-muted">Share</span>
      {links.map(([k, href, label]) => <a key={k} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:border-brand hover:bg-brand hover:text-white"><SocialIcon name={k} /></a>)}
      <a href={`https://wa.me/?text=${enc(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" className="grid h-10 w-10 place-items-center rounded-full border border-line text-xs font-semibold text-muted transition hover:border-brand hover:bg-brand hover:text-white">WA</a>
      <button type="button" onClick={copy} aria-label="Copy link" className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:border-brand hover:text-ink">{copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Link2 className="h-4 w-4" />}</button>
    </div>
  );
}

export default function InsightDetail() {
  const { slug } = useParams();
  const { data: post, loading, error, reload } = useFetch(`/insights/${slug}`);
  const related = useFetch('/insights', { params: { category: post?.category, limit: 4 }, enabled: !!post?.category });
  const html = useMemo(() => renderMarkdown(post?.content || ''), [post?.content]);
  const author = post?.author?.name || post?.authorName;
  useSeo({
    title: post?.seo?.title || post?.title,
    description: post?.seo?.description || post?.excerpt,
    image: post?.seo?.image || post?.featuredImage,
    type: 'article',
    jsonLd: post && { '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.excerpt, image: post.featuredImage, datePublished: post.publishedAt, dateModified: post.updatedAt, author: { '@type': post.author ? 'Person' : 'Organization', name: author }, publisher: { '@type': 'Organization', name: 'CENIZAS AI Technology Pvt. Ltd.' } },
  });

  if (loading && !post) return <PageLoader />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <div className="container-x pt-40"><ErrorState error={error} onRetry={reload} /></div>;
  const more = (related.data?.items || []).filter((p) => p._id !== post._id).slice(0, 3);

  return (
    <>
      <article>
        <header className="container-x max-w-4xl pb-12 pt-36 text-center sm:pt-44">
          <Link to="/insights" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> All insights</Link>
          <div className="flex justify-center"><Badge>{post.category}</Badge></div>
          <h1 className="h-display mt-6 text-4xl sm:text-5xl lg:text-6xl">{post.title}</h1>
          {post.excerpt && <p className="mx-auto mt-6 max-w-2xl text-xl text-muted">{post.excerpt}</p>}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-muted">
            {post.author?.photo && <img src={post.author.photo} alt="" className="h-9 w-9 rounded-full object-cover" />}
            <span className="font-medium text-ink">{author}</span>
            {post.publishedAt && <><span>·</span><time dateTime={post.publishedAt}>{fmtDate(post.publishedAt, { day: 'numeric', month: 'long', year: 'numeric' })}</time></>}
            {post.readingMinutes && <><span>·</span><span>{post.readingMinutes} min read</span></>}
          </div>
        </header>
        {post.featuredImage && <div className="container-x max-w-6xl"><Img src={post.featuredImage} alt={post.title} className="aspect-[21/9] w-full rounded-[2rem] border border-line object-cover" /></div>}
        <Section className="pt-16">
          <div className="container-x max-w-3xl">
            <div className="prose-cz" dangerouslySetInnerHTML={{ __html: html }} />
            {post.tags?.length > 0 && <div className="mt-12 flex flex-wrap gap-2">{post.tags.map((t) => <span key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">#{t}</span>)}</div>}
            <div className="mt-12 border-t border-line pt-8"><Share title={post.title} /></div>
          </div>
        </Section>
      </article>
      {more.length > 0 && (
        <Section className="bg-bg2">
          <div className="container-x">
            <h2 className="h-display text-3xl sm:text-4xl">Related articles</h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{more.map((p, i) => <InsightCard key={p._id} post={p} index={i} />)}</div>
          </div>
        </Section>
      )}
      <CTASection />
    </>
  );
}
