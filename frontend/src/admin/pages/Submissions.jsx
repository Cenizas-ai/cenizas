import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, ExternalLink, FileText, Loader2, Mail, Phone, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui';
import { api } from '../../services/api';
import { fmtDate, fmtDateTime, fmtTime12, telHref } from '../../utils/format';
import { Confirm, FilterSelect, Modal, PageHeader, Pagination, Panel, SearchBox, StatusPill, Table, useToast } from '../components/ui';
import { useAuth } from '../../context/AuthContext';

const CONFIG = {
  enquiries: {
    title: 'Contact Enquiries', description: 'Messages from the contact, demo, quote and support forms.',
    statuses: ['new', 'in-progress', 'responded', 'closed', 'spam'],
    filters: [{ name: 'source', label: 'Source', options: ['contact', 'product-demo', 'service-quote', 'support'] }],
    columns: [
      { key: 'fullName', label: 'Name', render: (r) => <><p className="font-medium">{r.fullName}</p><p className="text-xs text-muted">{r.email}</p></> },
      { key: 'service', label: 'Interest', render: (r) => r.product || r.service || '—' },
      { key: 'source', label: 'Source', render: (r) => <span className="capitalize">{r.source.replace('-', ' ')}</span> },
      { key: 'createdAt', label: 'Received', render: (r) => fmtDate(r.createdAt) },
    ],
    canDelete: () => true,
  },
  appointments: {
    title: 'Demo Bookings', description: 'Demo and meeting requests from the website. Confirm, reschedule or cancel — visitors are emailed automatically.',
    statuses: ['requested', 'confirmed', 'rescheduled', 'cancelled', 'completed', 'no-show'],
    filters: [],
    columns: [
      { key: 'fullName', label: 'Name', render: (r) => <><p className="font-medium">{r.fullName}</p><p className="text-xs text-muted">{r.reference}</p></> },
      { key: 'slot', label: 'Requested slot', render: (r) => `${fmtDate(r.date)} · ${fmtTime12(r.time)}` },
      { key: 'purpose', label: 'Purpose' },
    ],
    canDelete: (admin) => admin?.role === 'superadmin',
  },
  applications: {
    title: 'Job Applications', description: 'Applications from the Careers page. Resumes are private and downloadable only here.',
    statuses: ['new', 'reviewing', 'shortlisted', 'interview', 'rejected', 'hired'],
    filters: [],
    columns: [
      { key: 'fullName', label: 'Name', render: (r) => <><p className="font-medium">{r.fullName}</p><p className="text-xs text-muted">{r.email}</p></> },
      { key: 'position', label: 'Position' },
      { key: 'experience', label: 'Experience', render: (r) => r.experience || '—' },
      { key: 'createdAt', label: 'Applied', render: (r) => fmtDate(r.createdAt) },
    ],
    canDelete: (admin) => admin?.role === 'superadmin',
  },
};

function Detail({ label, children }) {
  if (!children) return null;
  return <div><dt className="text-xs uppercase tracking-wider text-muted">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words">{children}</dd></div>;
}

/** Loads the private resume (admin-only route) and shows PDFs in full, with a download button. */
function ResumeViewer({ app }) {
  const toast = useToast();
  const [file, setFile] = useState(null); // { url, isPdf }
  const [error, setError] = useState('');
  const name = app.resume?.originalName || 'resume';
  const mime = app.resume?.mimeType || '';
  const isPdf = mime === 'application/pdf' || /\.pdf$/i.test(name);

  useEffect(() => {
    let url;
    let alive = true;
    const ctrl = new AbortController();
    setFile(null); setError('');
    (async () => {
      try {
        const res = await api(`/admin/applications/${app._id}/resume`, { params: { inline: 1 }, signal: ctrl.signal });
        const blob = await res.blob();
        url = URL.createObjectURL(new Blob([blob], { type: isPdf ? 'application/pdf' : mime || blob.type }));
        if (alive) setFile({ url });
      } catch (e) { if (alive && e.name !== 'AbortError') setError(e.message || 'Could not load the resume'); }
    })();
    return () => { alive = false; ctrl.abort(); if (url) URL.revokeObjectURL(url); };
  }, [app._id, isPdf, mime]);

  const download = () => {
    if (!file) return toast('The resume is still loading', 'error');
    const a = Object.assign(document.createElement('a'), { href: file.url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
  };

  return (
    <div className="mt-8 border-t border-line pt-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <FileText className="h-5 w-5 text-brand" aria-hidden="true" />
        <p className="min-w-0 flex-1 truncate text-sm font-medium">{name}{app.resume?.size ? <span className="ml-2 text-xs text-muted">{(app.resume.size / 1024 / 1024).toFixed(2)} MB</span> : null}</p>
        {file && isPdf && <a href={file.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm text-brand2 hover:underline"><ExternalLink className="h-4 w-4" /> Open in new tab</a>}
        <Button size="sm" variant="secondary" onClick={download} disabled={!file}><Download className="h-4 w-4" /> Download</Button>
      </div>
      {error ? (
        <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>
      ) : !file ? (
        <div className="grid h-[70vh] place-items-center rounded-2xl border border-line bg-bg text-sm text-muted"><span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading resume…</span></div>
      ) : isPdf ? (
        <iframe title={`Resume of ${app.fullName}`} src={`${file.url}#view=FitH`} className="h-[75vh] w-full rounded-2xl border border-line bg-white" />
      ) : (
        <p className="rounded-2xl border border-line bg-bg p-5 text-sm text-muted">Word documents can't be previewed in the browser. Use <strong className="text-ink">Download</strong> to open it in Word or Google Docs.</p>
      )}
    </div>
  );
}

function Editor({ kind, item, onSaved, onClose }) {
  const toast = useToast();
  const cfg = CONFIG[kind];
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (item) setForm({ status: item.status, notes: item.notes || '', adminNotes: item.adminNotes || '', meetingLink: item.meetingLink || '', date: item.date, time: item.time, notifyVisitor: true });
  }, [item]);
  if (!item) return null;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const save = async (extra = {}) => {
    setBusy(true);
    try {
      const body = kind === 'appointments'
        ? { status: form.status, adminNotes: form.adminNotes, meetingLink: form.meetingLink, notifyVisitor: form.notifyVisitor, ...(form.date !== item.date || form.time !== item.time ? { date: form.date, time: form.time } : {}), ...extra }
        : { status: form.status, notes: form.notes };
      const updated = await api(`/admin/${kind}/${item._id}`, { method: 'PATCH', body });
      toast('Saved'); onSaved(updated);
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title={item.fullName} size={kind === 'applications' && item.resume?.storageKey ? 'xl' : 'lg'} footer={<><Button variant="secondary" size="sm" onClick={onClose}>Close</Button><Button size="sm" loading={busy} onClick={() => save()}>Save changes</Button></>}>
      <div className="grid gap-8 md:grid-cols-5">
        <dl className="space-y-4 text-sm md:col-span-3">
          <div className="flex flex-wrap gap-2">
            {item.email && <a href={`mailto:${item.email}`} className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs hover:border-brand"><Mail className="h-3.5 w-3.5" />{item.email}</a>}
            {item.phone && <a href={telHref(item.phone)} className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs hover:border-brand"><Phone className="h-3.5 w-3.5" />{item.phone}</a>}
          </div>
          {kind === 'enquiries' && <>
            <Detail label="Company">{item.company}</Detail><Detail label="Service">{item.service}</Detail><Detail label="Product">{item.product}</Detail>
            <Detail label="Budget">{item.budget}</Detail><Detail label="Source">{item.source}</Detail><Detail label="Message">{item.message}</Detail>
            <Detail label="Received">{fmtDateTime(item.createdAt)}</Detail>
          </>}
          {kind === 'appointments' && <>
            <Detail label="Reference">{item.reference}</Detail><Detail label="Company">{item.company}</Detail><Detail label="Purpose">{item.purpose}</Detail>
            <Detail label="Interested in">{item.interest}</Detail><Detail label="Notes from visitor">{item.notes}</Detail>
            {item.history?.length > 0 && <Detail label="History"><ul className="space-y-1 text-xs text-muted">{item.history.map((h, i) => <li key={i}>{fmtDateTime(h.at)} — {h.action} by {h.by}{h.note ? ` (${h.note})` : ''}</li>)}</ul></Detail>}
          </>}
          {kind === 'applications' && <>
            <Detail label="Position">{item.position}</Detail><Detail label="Experience">{item.experience}</Detail>
            <Detail label="LinkedIn">{item.linkedinUrl && <a href={item.linkedinUrl} target="_blank" rel="noreferrer" className="text-brand2 underline">{item.linkedinUrl}</a>}</Detail>
            <Detail label="Portfolio">{item.portfolioUrl && <a href={item.portfolioUrl} target="_blank" rel="noreferrer" className="text-brand2 underline">{item.portfolioUrl}</a>}</Detail>
            <Detail label="Message">{item.message}</Detail><Detail label="Applied">{fmtDateTime(item.createdAt)}</Detail>
          </>}
        </dl>
        <div className="space-y-4 md:col-span-2">
          <label className="block"><span className="label">Status</span><select className="field capitalize" value={form.status || ''} onChange={set('status')}>{cfg.statuses.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
          {kind === 'appointments' ? <>
            <div className="grid grid-cols-2 gap-2">
              <label className="block"><span className="label">Date</span><input type="date" className="field" value={form.date || ''} onChange={set('date')} /></label>
              <label className="block"><span className="label">Time</span><input type="time" step="900" className="field" value={form.time || ''} onChange={set('time')} /></label>
            </div>
            <label className="block"><span className="label">Meeting link</span><input className="field" value={form.meetingLink} onChange={set('meetingLink')} placeholder="https://meet…" /></label>
            <label className="block"><span className="label">Internal notes</span><textarea rows={4} className="field" value={form.adminNotes} onChange={set('adminNotes')} /></label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#FF6A00]" checked={form.notifyVisitor} onChange={set('notifyVisitor')} /> Email the visitor about this change</label>
            {item.status === 'requested' && <Button size="sm" className="w-full" loading={busy} onClick={() => save({ status: 'confirmed' })}>Confirm meeting</Button>}
          </> : (
            <label className="block"><span className="label">Internal notes</span><textarea rows={6} className="field" value={form.notes} onChange={set('notes')} /></label>
          )}
        </div>
      </div>
      {kind === 'applications' && item.resume?.storageKey && <ResumeViewer app={item} />}
    </Modal>
  );
}

export default function Submissions({ kind }) {
  const cfg = CONFIG[kind];
  const toast = useToast();
  const { admin } = useAuth();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const query = Object.fromEntries(params);

  const load = () => { setLoading(true); api(`/admin/${kind}`, { params: { limit: 20, ...query } }).then(setData).catch((e) => toast(e.message, 'error')).finally(() => setLoading(false)); };
  useEffect(load, [kind, params]); // eslint-disable-line react-hooks/exhaustive-deps
  const setQuery = (patch) => { const p = new URLSearchParams(params); Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k))); if (!('page' in patch)) p.delete('page'); setParams(p); };
  const remove = async () => { try { await api(`/admin/${kind}/${toDelete._id}`, { method: 'DELETE' }); toast('Deleted'); setToDelete(null); load(); } catch (e) { toast(e.message, 'error'); } };

  const columns = [
    ...cfg.columns,
    { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
    ...(cfg.canDelete(admin) ? [{ key: 'del', label: '', className: 'w-px', render: (r) => <button type="button" onClick={(e) => { e.stopPropagation(); setToDelete(r); }} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-red-500/10 hover:text-red-400" aria-label="Delete"><Trash2 className="h-4 w-4" /></button> }] : []),
  ];

  return (
    <>
      <PageHeader title={cfg.title} description={cfg.description} />
      <Panel>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <SearchBox value={query.q} onChange={(q) => setQuery({ q })} />
          <FilterSelect label="Status" value={query.status} options={cfg.statuses} onChange={(v) => setQuery({ status: v })} />
          {cfg.filters.map((f) => <FilterSelect key={f.name} label={f.label} value={query[f.name]} options={f.options} onChange={(v) => setQuery({ [f.name]: v })} />)}
        </div>
        <Table columns={columns} rows={data.items} loading={loading} onRowClick={setOpen} />
        <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(page) => setQuery({ page: String(page) })} />
      </Panel>
      <Editor kind={kind} item={open} onClose={() => setOpen(null)} onSaved={(u) => { setOpen(null); load(); return u; }} />
      <Confirm open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} message={`Delete the record for ${toDelete?.fullName}? This cannot be undone.`} />
    </>
  );
}
