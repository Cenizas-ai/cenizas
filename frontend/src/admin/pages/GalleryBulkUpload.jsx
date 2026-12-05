import { useRef, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { Button } from '../../components/ui';
import { api } from '../../services/api';
import { clearFetchCache } from '../../hooks/useFetch';
import { uploadFiles } from '../components/fields';
import { Modal, useToast } from '../components/ui';
import { GALLERY_CATEGORIES } from '../resources';

/** Upload many photos/videos at once and create gallery items for each. */
export default function GalleryBulkUpload({ open, onClose, onDone }) {
  const toast = useToast();
  const fileRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [category, setCategory] = useState(GALLERY_CATEGORIES[0]);
  const [event, setEvent] = useState('');
  const [events, setEvents] = useState([]);
  const [published, setPublished] = useState(true);
  const [busy, setBusy] = useState(false);

  const onOpen = () => { if (!events.length) api('/admin/events', { params: { limit: 100 } }).then((r) => setEvents(r.items)).catch(() => {}); };

  const submit = async () => {
    if (!files.length) return;
    setBusy(true);
    try {
      const media = [];
      for (let i = 0; i < files.length; i += 10) media.push(...await uploadFiles(files.slice(i, i + 10), 'gallery')); // eslint-disable-line no-await-in-loop
      await Promise.all(media.map((m) => api('/admin/gallery', { method: 'POST', body: {
        title: m.originalName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 160), url: m.url, type: m.type === 'video' ? 'video' : 'image',
        category, event: event || undefined, published,
      } })));
      clearFetchCache();
      toast(`${media.length} item${media.length > 1 ? 's' : ''} added to the gallery`);
      setFiles([]); onDone(); onClose();
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title="Bulk upload to gallery" footer={<><Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button><Button size="sm" loading={busy} disabled={!files.length} onClick={submit}>Upload {files.length || ''} file{files.length === 1 ? '' : 's'}</Button></>}>
      <div className="space-y-5" onFocus={onOpen} onMouseEnter={onOpen}>
        <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line px-6 py-10 text-muted hover:border-brand hover:text-ink">
          {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" />}
          {files.length ? `${files.length} file${files.length > 1 ? 's' : ''} selected` : 'Choose photos and videos'}
        </button>
        <input ref={fileRef} type="file" multiple accept="image/*,video/*" className="hidden" onChange={(e) => setFiles([...e.target.files])} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className="label">Category</span><select className="field" value={category} onChange={(e) => setCategory(e.target.value)}>{GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="block"><span className="label">Event (optional)</span><select className="field" value={event} onChange={(e) => setEvent(e.target.value)}><option value="">—</option>{events.map((ev) => <option key={ev._id} value={ev._id}>{ev.title}</option>)}</select></label>
        </div>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#FF6A00]" checked={published} onChange={(e) => setPublished(e.target.checked)} /> Publish immediately</label>
        <p className="text-xs text-muted">Titles are taken from file names — edit each item afterwards to add captions.</p>
      </div>
    </Modal>
  );
}
