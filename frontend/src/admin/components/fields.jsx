import { useEffect, useId, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, FileText, ImagePlus, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import { api } from '../../services/api';
import { Icon } from '../../components/ui';
import { ICON_NAMES } from '../../components/icons';
import { renderMarkdown } from '../../utils/markdown';
import { cx } from '../../utils/format';
import { Modal, Pagination, SearchBox, useToast } from './ui';

/* ---------- Media upload + picker ---------- */
export async function uploadFiles(files, folder = 'general') {
  const fd = new FormData();
  [...files].forEach((f) => fd.append('files', f));
  fd.append('folder', folder);
  const r = await api('/admin/media', { method: 'POST', body: fd });
  return r.items;
}

export function MediaPicker({ open, onClose, onPick, accept = 'image', multiple = false, folder }) {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState([]);
  const fileRef = useRef(null);
  const type = accept === 'any' ? '' : accept;

  const load = () => api('/admin/media', { params: { page, q, type, limit: 24 } }).then(setData).catch((e) => toast(e.message, 'error'));
  useEffect(() => { if (open) { load(); setSelected([]); } }, [open, page, q, type]); // eslint-disable-line react-hooks/exhaustive-deps

  const onUpload = async (e) => {
    if (!e.target.files?.length) return;
    setBusy(true);
    try {
      const items = await uploadFiles(e.target.files, folder);
      toast(`${items.length} file${items.length > 1 ? 's' : ''} uploaded`);
      if (!multiple && items[0]) { onPick(items[0]); onClose(); return; }
      setSelected((s) => [...s, ...items]);
      load();
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); e.target.value = ''; }
  };
  const toggle = (m) => {
    if (!multiple) { onPick(m); onClose(); return; }
    setSelected((s) => (s.some((x) => x._id === m._id) ? s.filter((x) => x._id !== m._id) : [...s, m]));
  };
  const acceptAttr = accept === 'video' ? 'video/*' : accept === 'image' ? 'image/*' : 'image/*,video/*,application/pdf';

  return (
    <Modal open={open} onClose={onClose} title="Media library" size="xl" footer={multiple && (
      <><span className="mr-auto self-center text-sm text-muted">{selected.length} selected</span><button type="button" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white disabled:opacity-40" disabled={!selected.length} onClick={() => { onPick(selected); onClose(); }}>Add selected</button></>
    )}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search files" />
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload {multiple ? 'files' : 'file'}
        </button>
        <input ref={fileRef} type="file" accept={acceptAttr} multiple className="hidden" onChange={onUpload} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {(data?.items || []).map((m) => {
          const sel = selected.some((x) => x._id === m._id);
          return (
            <button key={m._id} type="button" onClick={() => toggle(m)} className={cx('group relative aspect-square overflow-hidden rounded-xl border bg-bg2 text-left', sel ? 'border-brand ring-2 ring-brand' : 'border-line hover:border-brand/60')}>
              {m.type === 'image' && <img src={m.url} alt={m.alt || m.originalName} loading="lazy" className="h-full w-full object-cover" />}
              {m.type === 'video' && <video src={m.url} muted preload="metadata" className="h-full w-full object-cover" />}
              {m.type === 'document' && <div className="grid h-full place-items-center"><FileText className="h-8 w-8 text-muted" /></div>}
              <span className="absolute inset-x-0 bottom-0 truncate bg-black/70 px-2 py-1 text-[11px] text-white">{m.originalName}</span>
            </button>
          );
        })}
      </div>
      {data && !data.items.length && <p className="py-10 text-center text-muted">No files yet. Upload one to get started.</p>}
      {data && <Pagination page={data.page} pages={data.pages} total={data.total} onPage={setPage} />}
    </Modal>
  );
}

/* ---------- Generic field renderer ---------- */
function Label({ field, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="label">
      {field.label}{field.required && <span className="text-brand"> *</span>}
      {field.help && <span className="mt-0.5 block text-xs font-normal text-muted">{field.help}</span>}
    </label>
  );
}

function MediaField({ field, value, onChange }) {
  const [open, setOpen] = useState(false);
  const isVideo = field.accept === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(value || '');
  return (
    <div>
      <div className="flex gap-2">
        <input className="field" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="https://… or choose from the library" />
        <button type="button" onClick={() => setOpen(true)} className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-line px-3 text-sm hover:border-brand"><ImagePlus className="h-4 w-4" /> Choose</button>
      </div>
      {value && (
        <div className="relative mt-3 inline-block">
          {isVideo ? <video src={value} className="h-28 rounded-xl border border-line" muted /> : <img src={value} alt="" className="h-28 rounded-xl border border-line object-cover" />}
          <button type="button" onClick={() => onChange('')} className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-red-600 text-white" aria-label="Remove"><X className="h-3.5 w-3.5" /></button>
        </div>
      )}
      <MediaPicker open={open} onClose={() => setOpen(false)} accept={field.accept || 'image'} folder={field.folder} onPick={(m) => onChange(m.url)} />
    </div>
  );
}

function MediaListField({ field, value = [], onChange }) {
  const [open, setOpen] = useState(false);
  const update = (i, patch) => onChange(value.map((v, j) => (j === i ? { ...v, ...patch } : v)));
  const move = (i, d) => { const a = [...value]; [a[i], a[i + d]] = [a[i + d], a[i]]; onChange(a); };
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {value.map((m, i) => (
          <div key={`${m.url}-${i}`} className="rounded-xl border border-line bg-bg2 p-2">
            {m.type === 'video' ? <video src={m.url} muted className="aspect-video w-full rounded-lg object-cover" /> : <img src={m.url} alt="" className="aspect-video w-full rounded-lg object-cover" />}
            <input className="field mt-2 py-2 text-xs" value={m.alt || ''} onChange={(e) => update(i, { alt: e.target.value })} placeholder="Alt text / caption" />
            <div className="mt-2 flex justify-end gap-1">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="grid h-7 w-7 place-items-center rounded-lg border border-line disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="grid h-7 w-7 place-items-center rounded-lg border border-line disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid h-7 w-7 place-items-center rounded-lg border border-line text-red-400" aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setOpen(true)} className="grid min-h-40 place-items-center rounded-xl border border-dashed border-line text-sm text-muted hover:border-brand hover:text-ink">
          <span className="flex flex-col items-center gap-2"><Plus className="h-5 w-5" /> Add {field.accept === 'video' ? 'videos' : 'images'}</span>
        </button>
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} multiple accept={field.accept || 'image'} folder={field.folder} onPick={(items) => onChange([...value, ...items.map((m) => ({ url: m.url, alt: m.alt || '', type: m.type === 'video' ? 'video' : 'image' }))])} />
    </div>
  );
}

function PairsField({ field, value = [], onChange }) {
  const keys = field.keys || ['title', 'description'];
  const update = (i, k, v) => onChange(value.map((row, j) => (j === i ? { ...row, [k]: v } : row)));
  const move = (i, d) => { const a = [...value]; [a[i], a[i + d]] = [a[i + d], a[i]]; onChange(a); };
  return (
    <div className="space-y-3">
      {value.map((row, i) => (
        <div key={i} className="flex gap-2 rounded-xl border border-line bg-bg2 p-3">
          <div className="grid flex-1 gap-2">
            {keys.map((k) => (k === 'description' || k === 'body'
              ? <textarea key={k} rows={2} className="field" value={row[k] || ''} onChange={(e) => update(i, k, e.target.value)} placeholder={k[0].toUpperCase() + k.slice(1)} />
              : k === 'image'
                ? <MediaField key={k} field={{}} value={row[k]} onChange={(v) => update(i, k, v)} />
                : <input key={k} className="field" value={row[k] || ''} onChange={(e) => update(i, k, e.target.value)} placeholder={k[0].toUpperCase() + k.slice(1)} />))}
          </div>
          <div className="flex flex-col gap-1">
            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="grid h-8 w-8 place-items-center rounded-lg border border-line disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
            <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="grid h-8 w-8 place-items-center rounded-lg border border-line disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid h-8 w-8 place-items-center rounded-lg border border-line text-red-400" aria-label="Remove"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, {}])} className="inline-flex items-center gap-2 rounded-full border border-dashed border-line px-4 py-2 text-sm text-muted hover:border-brand hover:text-ink"><Plus className="h-4 w-4" /> Add item</button>
    </div>
  );
}

function RefField({ field, value, onChange, multiple }) {
  const [options, setOptions] = useState([]);
  useEffect(() => {
    api(`/admin/${field.resource}`, { params: { limit: 100 } }).then((r) => setOptions(r.items)).catch(() => {});
  }, [field.resource]);
  const labelOf = (o) => o[field.labelKey || 'title'] || o.name || o.title;
  const ids = multiple ? (value || []).map((v) => (typeof v === 'object' ? v._id : v)) : [];
  if (multiple) {
    return (
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = ids.includes(o._id);
          return <button key={o._id} type="button" onClick={() => onChange(on ? ids.filter((x) => x !== o._id) : [...ids, o._id])} className={cx('rounded-full border px-3 py-1.5 text-xs', on ? 'border-brand bg-brand/15 text-ink' : 'border-line text-muted')}>{labelOf(o)}</button>;
        })}
        {!options.length && <p className="text-sm text-muted">No records available.</p>}
      </div>
    );
  }
  const id = typeof value === 'object' && value ? value._id : value;
  return (
    <select className="field" value={id || ''} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">{field.placeholder || '— None —'}</option>
      {options.map((o) => <option key={o._id} value={o._id}>{labelOf(o)}</option>)}
    </select>
  );
}

function MarkdownField({ value, onChange, rows = 14 }) {
  const [preview, setPreview] = useState(false);
  return (
    <div>
      <div className="mb-2 flex gap-1 text-xs">
        <button type="button" onClick={() => setPreview(false)} className={cx('rounded-full px-3 py-1', !preview ? 'bg-brand text-white' : 'text-muted')}>Write</button>
        <button type="button" onClick={() => setPreview(true)} className={cx('rounded-full px-3 py-1', preview ? 'bg-brand text-white' : 'text-muted')}>Preview</button>
        <span className="ml-auto self-center text-muted">Markdown supported: ## headings, **bold**, - lists, [links](url), ![image](url)</span>
      </div>
      {preview
        ? <div className="prose-cz min-h-40 rounded-xl border border-line bg-bg2 p-5" dangerouslySetInnerHTML={{ __html: renderMarkdown(value || '') }} />
        : <textarea rows={rows} className="field font-mono text-[13px] leading-6" value={value || ''} onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}

export function FieldInput({ field, value, onChange, error }) {
  const id = useId();
  let control;
  switch (field.type) {
    case 'textarea': control = <textarea id={id} rows={field.rows || 4} className="field" value={value ?? ''} onChange={(e) => onChange(e.target.value)} maxLength={field.max} />; break;
    case 'markdown': control = <MarkdownField value={value} onChange={onChange} rows={field.rows} />; break;
    case 'number': control = <input id={id} type="number" className="field" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />; break;
    case 'date': control = <input id={id} type="date" className="field" value={value ? String(value).slice(0, 10) : ''} onChange={(e) => onChange(e.target.value || null)} />; break;
    case 'checkbox':
      return (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-bg2 px-4 py-3">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#FF6A00]" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          <span><span className="text-sm font-medium">{field.label}</span>{field.help && <span className="block text-xs text-muted">{field.help}</span>}</span>
        </label>
      );
    case 'select':
      control = (
        <select id={id} className="field" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {!field.required && <option value="">—</option>}
          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
      break;
    case 'multiselect':
      control = (
        <div className="flex flex-wrap gap-2">
          {field.options.map((o) => {
            const on = (value || []).includes(o);
            return <button key={o} type="button" onClick={() => onChange(on ? value.filter((x) => x !== o) : [...(value || []), o])} className={cx('rounded-full border px-3 py-1.5 text-xs', on ? 'border-brand bg-brand/15 text-ink' : 'border-line text-muted')}>{o}</button>;
          })}
        </div>
      );
      break;
    case 'weekdays':
      control = (
        <div className="flex flex-wrap gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => {
            const on = (value || []).includes(i);
            return <button key={d} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== i) : [...(value || []), i].sort())} className={cx('rounded-full border px-3 py-1.5 text-xs', on ? 'border-brand bg-brand/15 text-ink' : 'border-line text-muted')}>{d}</button>;
          })}
        </div>
      );
      break;
    case 'list':
      control = (
        <textarea id={id} rows={field.rows || 5} className="field" placeholder="One item per line"
          value={(value || []).join('\n')}
          onChange={(e) => onChange(e.target.value.split('\n').map((s) => s.replace(/\s+$/, '')).filter((s, i, a) => s || i === a.length - 1))}
          onBlur={(e) => onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))}
        />
      );
      break;
    case 'pairs': control = <PairsField field={field} value={value} onChange={onChange} />; break;
    case 'media': control = <MediaField field={field} value={value} onChange={onChange} />; break;
    case 'mediaList': control = <MediaListField field={field} value={value} onChange={onChange} />; break;
    case 'ref': control = <RefField field={field} value={value} onChange={onChange} />; break;
    case 'refs': control = <RefField field={field} value={value} onChange={onChange} multiple />; break;
    case 'icon':
      control = (
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Icon name={value} className="h-5 w-5" /></span>
          <select id={id} className="field" value={value || ''} onChange={(e) => onChange(e.target.value)}>{ICON_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}</select>
        </div>
      );
      break;
    case 'color':
      control = <div className="flex items-center gap-3"><input type="color" value={value || '#FF6A00'} onChange={(e) => onChange(e.target.value)} className="h-11 w-14 rounded-lg border border-line bg-transparent" /><input id={id} className="field" value={value || ''} onChange={(e) => onChange(e.target.value)} /></div>;
      break;
    default:
      control = (
        <>
          <input id={id} type={field.inputType || 'text'} className="field" value={value ?? ''} onChange={(e) => onChange(e.target.value)} maxLength={field.max} placeholder={field.placeholder} list={field.suggestions ? `${id}-list` : undefined} />
          {field.suggestions && <datalist id={`${id}-list`}>{field.suggestions.map((o) => <option key={o} value={o} />)}</datalist>}
        </>
      );
  }
  return (
    <div className={field.wide ? 'sm:col-span-2' : ''}>
      <Label field={field} htmlFor={id} />
      {control}
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}

/** Get/set nested values with dot paths ("seo.title"). */
export const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
export function setPath(obj, path, value) {
  const keys = path.split('.');
  const out = { ...obj };
  let cur = out;
  keys.slice(0, -1).forEach((k) => { cur[k] = { ...(cur[k] || {}) }; cur = cur[k]; });
  cur[keys[keys.length - 1]] = value;
  return out;
}

/** Renders grouped field definitions: [{ section, fields: [...] }] or a flat array. */
export function FieldGrid({ fields, values, onChange, errors = {} }) {
  const groups = fields[0]?.section ? fields : [{ fields }];
  return (
    <div className="space-y-8">
      {groups.map((g, gi) => (
        <fieldset key={g.section || gi} className="space-y-5">
          {g.section && <legend className="mb-4 w-full border-b border-line pb-2 font-display text-base font-semibold">{g.section}</legend>}
          <div className="grid gap-5 sm:grid-cols-2">
            {g.fields.map((f) => (
              <FieldInput key={f.name} field={f} value={getPath(values, f.name)} onChange={(v) => onChange(setPath(values, f.name, v))} error={errors[f.name]} />
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
