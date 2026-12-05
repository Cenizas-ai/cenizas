import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Save } from 'lucide-react';
import { Button, PageLoader } from '../../components/ui';
import { api } from '../../services/api';
import { clearFetchCache } from '../../hooks/useFetch';
import { FieldGrid, getPath } from '../components/fields';
import { PageHeader, Panel, useToast } from '../components/ui';
import { RESOURCES } from '../resources';

const flatFields = (fields) => (fields[0]?.section ? fields.flatMap((g) => g.fields) : fields);

/** Normalise populated refs back to ids before saving. */
function toPayload(values, fields) {
  const out = { ...values };
  for (const f of flatFields(fields)) {
    const v = getPath(out, f.name);
    if (f.type === 'ref' && v && typeof v === 'object') out[f.name] = v._id;
    if (f.type === 'refs' && Array.isArray(v)) out[f.name] = v.map((x) => (typeof x === 'object' ? x._id : x));
    if (f.type === 'ref' && v === '') out[f.name] = null;
    if (f.name === 'slug' && !v) delete out.slug;
  }
  delete out.id; delete out.isOpen; delete out.readingMinutes;
  return out;
}

export default function ResourceEdit({ name }) {
  const cfg = RESOURCES[name];
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const toast = useToast();
  const [values, setValues] = useState(isNew ? { ...(cfg.defaults || {}) } : null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (isNew) { setValues({ ...(cfg.defaults || {}) }); return; }
    api(`/admin/${name}/${id}`).then(setValues).catch((e) => { toast(e.message, 'error'); navigate(`/admin/${name}`); });
  }, [name, id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!dirty) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const save = async (e) => {
    e.preventDefault();
    const missing = {};
    flatFields(cfg.fields).forEach((f) => { const v = getPath(values, f.name); if (f.required && (v === undefined || v === null || v === '')) missing[f.name] = `${f.label} is required`; });
    setErrors(missing);
    if (Object.keys(missing).length) { toast('Please fill in the required fields', 'error'); return; }
    setSaving(true);
    try {
      const body = toPayload(values, cfg.fields);
      const doc = isNew ? await api(`/admin/${name}`, { method: 'POST', body }) : await api(`/admin/${name}/${id}`, { method: 'PUT', body });
      clearFetchCache();
      setDirty(false);
      toast(`${cfg.singular} saved`);
      if (isNew) navigate(`/admin/${name}/${doc._id}`, { replace: true }); else setValues(doc);
    } catch (err) {
      if (err.details) setErrors(err.details);
      toast(err.message, 'error');
    } finally { setSaving(false); }
  };

  if (!values) return <PageLoader />;
  const title = values.title || values.name;

  return (
    <form onSubmit={save} noValidate>
      <Link to={`/admin/${name}`} className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> {cfg.title}</Link>
      <PageHeader
        title={isNew ? `New ${cfg.singular.toLowerCase()}` : title || cfg.singular}
        actions={<>
          {!isNew && cfg.publicPath && values.published && <Button size="sm" variant="secondary" href={cfg.publicPath(values)}>View <ExternalLink className="h-4 w-4" /></Button>}
          <Button size="sm" type="submit" loading={saving}><Save className="h-4 w-4" /> Save</Button>
        </>}
      />
      <Panel className="p-6 sm:p-8">
        <FieldGrid fields={cfg.fields} values={values} errors={errors} onChange={(v) => { setValues(v); setDirty(true); }} />
      </Panel>
      <div className="sticky bottom-4 mt-6 flex justify-end">
        <Button type="submit" loading={saving} className="shadow-soft"><Save className="h-4 w-4" /> Save {cfg.singular.toLowerCase()}</Button>
      </div>
    </form>
  );
}
