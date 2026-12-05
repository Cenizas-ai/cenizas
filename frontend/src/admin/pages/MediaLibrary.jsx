import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { Button } from '../../components/ui';
import { api } from '../../services/api';
import { fmtBytes, fmtDate } from '../../utils/format';
import { uploadFiles } from '../components/fields';
import { Confirm, FilterSelect, Modal, PageHeader, Pagination, Panel, SearchBox, useToast } from '../components/ui';

export default function MediaLibrary() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(null);
  const [alt, setAlt] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [drag, setDrag] = useState(false);
  const fileRef = useRef(null);
  const query = Object.fromEntries(params);

  const load = () => api('/admin/media', { params: { limit: 30, ...query } }).then(setData).catch((e) => toast(e.message, 'error'));
  useEffect(() => { load(); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setAlt(open?.alt || ''), [open]);
  const setQuery = (patch) => { const p = new URLSearchParams(params); Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k))); if (!('page' in patch)) p.delete('page'); setParams(p); };

  const upload = async (files) => {
    if (!files?.length) return;
    setBusy(true);
    try { const items = await uploadFiles(files, query.folder || 'general'); toast(`${items.length} file${items.length > 1 ? 's' : ''} uploaded`); load(); } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };
  const saveAlt = async () => { try { await api(`/admin/media/${open._id}`, { method: 'PATCH', body: { alt, folder: open.folder } }); toast('Saved'); setOpen(null); load(); } catch (e) { toast(e.message, 'error'); } };
  const remove = async () => { try { await api(`/admin/media/${toDelete._id}`, { method: 'DELETE' }); toast('File deleted'); setToDelete(null); setOpen(null); load(); } catch (e) { toast(e.message, 'error'); } };
  const copy = (url) => navigator.clipboard?.writeText(url).then(() => toast('URL copied'));

  return (
    <>
      <PageHeader title="Media Library" description="Images, videos and documents used across the website. Files are stored in your configured storage (local or Cloudinary)." actions={<Button size="sm" loading={busy} onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Upload</Button>} />
      <input ref={fileRef} type="file" multiple accept="image/*,video/*,application/pdf" className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
      <Panel
        className={drag ? 'ring-2 ring-brand' : ''}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
      >
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <SearchBox value={query.q} onChange={(q) => setQuery({ q })} placeholder="Search files" />
          <FilterSelect label="Type" value={query.type} options={['image', 'video', 'document']} onChange={(v) => setQuery({ type: v })} />
          <FilterSelect label="Folder" value={query.folder} options={['general', 'products', 'case-studies', 'events', 'gallery', 'insights', 'team', 'clients', 'branding']} onChange={(v) => setQuery({ folder: v })} />
          <span className="ml-auto hidden text-xs text-muted sm:block">{busy ? <span className="flex items-center gap-2"><Loader2 className="h-3.5 w-3.5 animate-spin" />Uploading…</span> : 'Drag & drop files here to upload'}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 lg:grid-cols-6">
          {data.items.map((m) => (
            <button key={m._id} type="button" onClick={() => setOpen(m)} className="group overflow-hidden rounded-xl border border-line bg-bg2 text-left hover:border-brand/60">
              <div className="aspect-square overflow-hidden">
                {m.type === 'image' && <img src={m.url} alt={m.alt || ''} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />}
                {m.type === 'video' && <video src={m.url} muted preload="metadata" className="h-full w-full object-cover" />}
                {m.type === 'document' && <div className="grid h-full place-items-center"><FileText className="h-10 w-10 text-muted" /></div>}
              </div>
              <p className="truncate px-2 py-1.5 text-xs text-muted">{m.originalName}</p>
            </button>
          ))}
        </div>
        {!data.items.length && <p className="pb-12 text-center text-muted">No files yet. Upload or drop files to get started.</p>}
        <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(page) => setQuery({ page: String(page) })} />
      </Panel>
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.originalName || 'File'} size="lg" footer={<>
        <Button size="sm" variant="secondary" className="mr-auto text-red-400" onClick={() => setToDelete(open)}><Trash2 className="h-4 w-4" /> Delete</Button>
        <Button size="sm" variant="secondary" onClick={() => copy(open.url)}><Copy className="h-4 w-4" /> Copy URL</Button>
        <Button size="sm" onClick={saveAlt}>Save</Button>
      </>}>
        {open && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-line bg-bg2">
              {open.type === 'image' && <img src={open.url} alt={open.alt || ''} className="w-full" />}
              {open.type === 'video' && <video src={open.url} controls className="w-full" />}
              {open.type === 'document' && <a href={open.url} target="_blank" rel="noreferrer" className="grid h-48 place-items-center text-brand2 underline">Open document</a>}
            </div>
            <div className="space-y-4 text-sm">
              <label className="block"><span className="label">Alt text (describes the image for screen readers & SEO)</span><input className="field" value={alt} onChange={(e) => setAlt(e.target.value)} /></label>
              <dl className="grid grid-cols-2 gap-3 text-muted">
                <dt>Type</dt><dd className="text-ink">{open.mimeType}</dd>
                <dt>Size</dt><dd className="text-ink">{fmtBytes(open.size)}</dd>
                {open.width && <><dt>Dimensions</dt><dd className="text-ink">{open.width} × {open.height}</dd></>}
                <dt>Folder</dt><dd className="text-ink">{open.folder}</dd>
                <dt>Uploaded</dt><dd className="text-ink">{fmtDate(open.createdAt)}</dd>
              </dl>
              <input readOnly className="field text-xs" value={open.url} onFocus={(e) => e.target.select()} aria-label="File URL" />
            </div>
          </div>
        )}
      </Modal>
      <Confirm open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} message="Delete this file permanently? Pages that use it will show a broken image." />
    </>
  );
}
