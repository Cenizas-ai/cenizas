import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bot, Globe, Mail, MessagesSquare, MonitorSmartphone, Phone, Trash2, User } from 'lucide-react';
import { Button, PageLoader } from '../../components/ui';
import { api } from '../../services/api';
import { cx, fmtDate, fmtDateTime, fmtTime12, telHref } from '../../utils/format';
import { renderMarkdown } from '../../utils/markdown';
import { Confirm, FilterSelect, Modal, PageHeader, Pagination, Panel, SearchBox, StatusPill, Table, useToast } from '../components/ui';
import { ago } from './Dashboard';

const CONV_STATUSES = ['new', 'reviewed', 'follow-up', 'closed'];

function useList(path) {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const query = Object.fromEntries([...params].filter(([k]) => k !== 'open'));
  const key = JSON.stringify(query);
  const load = useCallback(() => {
    setLoading(true);
    api(path, { params: { limit: 20, ...JSON.parse(key) } }).then(setData).catch((e) => toast(e.message, 'error')).finally(() => setLoading(false));
  }, [path, key, toast]);
  useEffect(load, [load]);
  const setQuery = (patch) => {
    const p = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    if (!('page' in patch)) p.delete('page');
    setParams(p);
  };
  return { data, loading, load, query, setQuery, open: params.get('open'), setOpen: (id) => setQuery({ open: id, page: query.page }) };
}

function Info({ icon: I, label, children }) {
  if (!children) return null;
  return (
    <div className="flex items-start gap-3">
      <I className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
      <div className="min-w-0"><p className="text-[11px] uppercase tracking-wider text-muted">{label}</p><div className="break-words text-sm">{children}</div></div>
    </div>
  );
}

function Transcript({ messages }) {
  return (
    <div className="space-y-3">
      {messages.map((m, i) => (
        <div key={i} className={cx('flex gap-2', m.role === 'user' && 'justify-end')}>
          {m.role !== 'user' && <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"><Bot className="h-4 w-4" /></span>}
          <div className={cx('max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed', m.role === 'user' ? 'rounded-br-md bg-brand text-white' : 'chat-md rounded-bl-md border border-line bg-bg2')}>
            {m.role === 'user' ? <p className="whitespace-pre-wrap">{m.content}</p> : <div dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content || '') }} />}
            <p className={cx('mt-1 text-[10px]', m.role === 'user' ? 'text-white/70' : 'text-muted')}>{fmtDateTime(m.at)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ====================== Zen conversations ====================== */
export function Conversations() {
  const { data, loading, load, query, setQuery, open, setOpen } = useList('/admin/conversations');
  const [conv, setConv] = useState(null);
  const [notes, setNotes] = useState('');
  const [confirm, setConfirm] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!open) { setConv(null); return; }
    api(`/admin/conversations/${open}`).then((c) => { setConv(c); setNotes(c.notes || ''); }).catch((e) => toast(e.message, 'error'));
  }, [open, toast]);

  const patch = async (body) => {
    try { const c = await api(`/admin/conversations/${conv._id}`, { method: 'PATCH', body }); setConv(c); toast('Saved'); load(); } catch (e) { toast(e.message, 'error'); }
  };
  const remove = async () => {
    try { await api(`/admin/conversations/${conv._id}`, { method: 'DELETE' }); toast('Conversation deleted'); setConfirm(false); setOpen(''); load(); } catch (e) { toast(e.message, 'error'); }
  };

  return (
    <>
      <PageHeader title="Zen Conversations" description="Chats with Zen, with the visitor's details. Stored for visitors who accepted cookies or introduced themselves in the chat." />
      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="overflow-hidden lg:col-span-2">
          <div className="flex flex-wrap gap-2 border-b border-line p-4">
            <SearchBox value={query.q} onChange={(q) => setQuery({ q })} placeholder="Search name, email or message…" />
            <FilterSelect value={query.status} onChange={(status) => setQuery({ status })} options={CONV_STATUSES} label="Status" />
          </div>
          <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto">
            {loading && !data.items.length && <li className="p-6"><div className="h-4 animate-pulse rounded bg-card2" /></li>}
            {!loading && !data.items.length && <li className="p-10 text-center text-sm text-muted">No conversations yet.</li>}
            {data.items.map((c) => {
              const first = c.messages?.find((m) => m.role === 'user')?.content;
              return (
                <li key={c._id}>
                  <button type="button" onClick={() => setOpen(c._id)} className={cx('flex w-full gap-3 px-4 py-3.5 text-left transition hover:bg-white/[0.03]', open === c._id && 'bg-brand/10')}>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand2 text-sm font-semibold text-white">{(c.name || '?')[0].toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2"><span className="truncate font-medium">{c.name || 'Anonymous visitor'}</span><span className="shrink-0 text-[11px] text-muted">{ago(c.lastMessageAt)}</span></span>
                      <span className="block truncate text-xs text-muted">{c.email || c.device || '—'}</span>
                      <span className="mt-1 flex items-center justify-between gap-2"><span className="truncate text-xs text-muted/80">“{first}”</span><StatusPill status={c.status} /></span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(page) => setQuery({ page: String(page) })} />
        </Panel>

        <Panel className="lg:col-span-3">
          {!open && <div className="grid h-full min-h-80 place-items-center p-10 text-center text-sm text-muted"><div><MessagesSquare className="mx-auto mb-3 h-8 w-8 text-brand" />Select a conversation to read it.</div></div>}
          {open && !conv && <PageLoader />}
          {conv && (
            <div>
              <div className="border-b border-line p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold">{conv.name || 'Anonymous visitor'}</h2>
                    <p className="text-xs text-muted">Started {fmtDateTime(conv.createdAt)} · {conv.messageCount} messages · {conv.mode === 'ai' ? 'AI answers' : 'Knowledge-base answers'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select value={conv.status} onChange={(e) => patch({ status: e.target.value })} className="field h-9 w-auto rounded-full py-0 text-xs" aria-label="Status">
                      {CONV_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button type="button" onClick={() => setConfirm(true)} className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:border-red-500 hover:text-red-400" aria-label="Delete conversation"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Info icon={Mail} label="Email">{conv.email && <a href={`mailto:${conv.email}`} className="text-brand2 hover:underline">{conv.email}</a>}</Info>
                  <Info icon={Phone} label="Phone">{conv.phone && <a href={telHref(conv.phone)} className="text-brand2 hover:underline">{conv.phone}</a>}</Info>
                  <Info icon={MonitorSmartphone} label="Device">{[conv.device, conv.browser].filter(Boolean).join(' · ')}</Info>
                  <Info icon={Globe} label="Last page">{conv.page && <span className="font-mono text-xs">{conv.page}</span>}</Info>
                  <Info icon={User} label="Visitor profile">{conv.visitorId && <Link to={`/admin/visitors?open=${conv.visitorId}`} className="text-brand2 hover:underline">View visitor activity →</Link>}</Info>
                </div>
              </div>
              <div data-lenis-prevent className="max-h-[50vh] overflow-y-auto p-6"><Transcript messages={conv.messages} /></div>
              <div className="border-t border-line p-6">
                <label htmlFor="conv-notes" className="label">Internal notes</label>
                <textarea id="conv-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="field" placeholder="e.g. Called back on Monday, interested in CENIVA demo" />
                <div className="mt-3 flex justify-end"><Button size="sm" onClick={() => patch({ notes })}>Save notes</Button></div>
              </div>
            </div>
          )}
        </Panel>
      </div>
      <Confirm open={confirm} onClose={() => setConfirm(false)} onConfirm={remove} message="This permanently deletes the conversation transcript." />
    </>
  );
}

/* ====================== Visitors ====================== */
function VisitorModal({ id, onClose, onDeleted }) {
  const [d, setD] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const toast = useToast();
  useEffect(() => { if (id) { setD(null); api(`/admin/visitors/${id}`).then(setD).catch((e) => toast(e.message, 'error')); } }, [id, toast]);
  const v = d?.visitor;
  const remove = async () => {
    try { await api(`/admin/visitors/${v._id}`, { method: 'DELETE' }); toast('Visitor data erased'); setConfirm(false); onDeleted(); } catch (e) { toast(e.message, 'error'); }
  };
  return (
    <Modal open={!!id} onClose={onClose} size="lg" title={v ? v.name || v.email || `Visitor ${v.visitorId.slice(0, 8)}` : 'Visitor'}
      footer={v && <Button variant="secondary" size="sm" className="mr-auto text-red-400" onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" />Erase visitor data</Button>}>
      {!d ? <PageLoader /> : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <Info icon={User} label="Name">{v.name}</Info>
            <Info icon={Mail} label="Email">{v.email && <a href={`mailto:${v.email}`} className="text-brand2">{v.email}</a>}</Info>
            <Info icon={Phone} label="Phone">{v.phone}</Info>
            <Info icon={MonitorSmartphone} label="Device">{[v.device, v.os, v.browser].filter(Boolean).join(' · ')}</Info>
            <Info icon={Globe} label="Language / timezone">{[v.language, v.timezone].filter(Boolean).join(' · ')}</Info>
            <Info icon={Globe} label="Screen · IP (anonymised)">{[v.screen, v.ip].filter(Boolean).join(' · ')}</Info>
            <Info icon={Globe} label="Came from">{v.referrer || 'Direct'}{v.utm?.source && ` · utm: ${v.utm.source}/${v.utm.medium || ''}`}</Info>
            <Info icon={Globe} label="Landing page">{v.landingPage}</Info>
            <Info icon={Globe} label="Activity">{`${v.sessions} visits · ${v.pageViews} pages · ${v.chats} chats`}<br /><span className="text-xs text-muted">First seen {fmtDateTime(v.firstSeen)} · last seen {ago(v.lastSeen)}</span></Info>
          </div>

          {(d.bookings.length > 0 || d.enquiries.length > 0) && (
            <div className="grid gap-4 sm:grid-cols-2">
              {d.bookings.length > 0 && <div><h3 className="mb-2 text-sm font-semibold">Demo bookings</h3><ul className="space-y-2">{d.bookings.map((b) => <li key={b._id} className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm"><Link to={`/admin/appointments?q=${b.reference}`} className="hover:text-brand2">{fmtDate(b.date)} · {fmtTime12(b.time)}</Link><StatusPill status={b.status} /></li>)}</ul></div>}
              {d.enquiries.length > 0 && <div><h3 className="mb-2 text-sm font-semibold">Enquiries</h3><ul className="space-y-2">{d.enquiries.map((e) => <li key={e._id} className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm"><span className="capitalize">{e.source.replace('-', ' ')} · {fmtDate(e.createdAt)}</span><StatusPill status={e.status} /></li>)}</ul></div>}
            </div>
          )}

          <div>
            <h3 className="mb-3 text-sm font-semibold">Zen conversations ({d.conversations.length})</h3>
            {d.conversations.length ? d.conversations.map((c) => (
              <details key={c._id} className="mb-3 rounded-2xl border border-line">
                <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm"><span>{fmtDateTime(c.lastMessageAt)} · {c.messageCount} messages</span><StatusPill status={c.status} /></summary>
                <div className="border-t border-line p-4"><Transcript messages={c.messages} /></div>
              </details>
            )) : <p className="text-sm text-muted">No conversations.</p>}
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Page history (latest {d.views.length})</h3>
            <ol className="relative space-y-3 border-l border-line pl-5">
              {d.views.map((p) => (
                <li key={p._id} className="relative text-sm">
                  <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-brand" />
                  <span className="font-mono text-xs">{p.path}</span> <span className="text-muted">· {p.title?.split('|')[0]}</span>
                  <p className="text-[11px] text-muted">{fmtDateTime(p.createdAt)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
      <Confirm open={confirm} onClose={() => setConfirm(false)} onConfirm={remove} confirmLabel="Erase" message="Deletes this visitor's profile and Zen conversations. Their page views remain only as anonymous counts. This cannot be undone." />
    </Modal>
  );
}

export function Visitors() {
  const { data, loading, load, query, setQuery, open, setOpen } = useList('/admin/visitors');
  const columns = [
    { key: 'who', label: 'Visitor', render: (v) => (
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand/15 text-xs font-semibold text-brand2">{(v.name || '?')[0].toUpperCase()}</span>
        <div className="min-w-0"><p className="truncate font-medium">{v.name || `Visitor ${v.visitorId.slice(0, 8)}`}</p><p className="truncate text-xs text-muted">{v.email || 'No contact details'}</p></div>
      </div>
    ) },
    { key: 'device', label: 'Device', render: (v) => <><p>{v.device} · {v.os}</p><p className="text-xs text-muted">{v.browser}</p></> },
    { key: 'activity', label: 'Activity', render: (v) => <><p>{v.pageViews} pages · {v.sessions} visits</p><p className="text-xs text-muted">{v.chats ? `${v.chats} Zen chat${v.chats > 1 ? 's' : ''}` : 'No chats'}</p></> },
    { key: 'lastPage', label: 'Last page', render: (v) => <span className="font-mono text-xs">{v.lastPage || '—'}</span> },
    { key: 'lastSeen', label: 'Last seen', render: (v) => <><p>{ago(v.lastSeen)}</p><p className="text-xs text-muted">since {fmtDate(v.firstSeen)}</p></> },
  ];
  return (
    <>
      <PageHeader title="Visitors" description="People who accepted cookies on the website. Contact details appear once they share them with Zen or a form." />
      <Panel className="overflow-hidden">
        <div className="flex flex-wrap gap-2 border-b border-line p-4">
          <SearchBox value={query.q} onChange={(q) => setQuery({ q })} placeholder="Search name, email, page…" />
          <FilterSelect value={query.device} onChange={(device) => setQuery({ device })} options={['Desktop', 'Mobile', 'Tablet']} label="Device" />
        </div>
        <Table columns={columns} rows={data.items} loading={loading} onRowClick={(v) => setOpen(v.visitorId)} empty="No visitors have accepted cookies yet." />
        <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(page) => setQuery({ page: String(page) })} />
      </Panel>
      <VisitorModal id={open} onClose={() => setOpen('')} onDeleted={() => { setOpen(''); load(); }} />
    </>
  );
}
