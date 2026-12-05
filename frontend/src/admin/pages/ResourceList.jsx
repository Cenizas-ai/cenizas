import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ExternalLink, Eye, EyeOff, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '../../components/ui';
import { api } from '../../services/api';
import { clearFetchCache } from '../../hooks/useFetch';
import { Confirm, FilterSelect, PageHeader, Pagination, Panel, SearchBox, StatusPill, Table, useToast } from '../components/ui';
import { RESOURCES } from '../resources';
import GalleryBulkUpload from './GalleryBulkUpload';

export default function ResourceList({ name }) {
  const cfg = RESOURCES[name];
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bulk, setBulk] = useState(false);
  const query = Object.fromEntries(params);

  const load = () => {
    setLoading(true);
    api(`/admin/${name}`, { params: { page: 1, limit: 20, ...query } })
      .then(setData).catch((e) => toast(e.message, 'error')).finally(() => setLoading(false));
  };
  useEffect(load, [name, params]); // eslint-disable-line react-hooks/exhaustive-deps

  const setQuery = (patch) => {
    const p = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    if (!('page' in patch)) p.delete('page');
    setParams(p);
  };

  const togglePublish = async (row, e) => {
    e.stopPropagation();
    try {
      await api(`/admin/${name}/${row._id}/publish`, { method: 'PATCH', body: { published: !row.published } });
      clearFetchCache();
      toast(row.published ? 'Unpublished' : 'Published');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };
  const remove = async () => {
    setBusy(true);
    try { await api(`/admin/${name}/${toDelete._id}`, { method: 'DELETE' }); clearFetchCache(); toast('Deleted'); setToDelete(null); load(); } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };

  const columns = [
    ...cfg.columns,
    { key: 'published', label: 'Status', render: (r) => <StatusPill status={r.published ? 'published' : 'draft'} /> },
    {
      key: 'actions', label: '', className: 'w-px whitespace-nowrap text-right',
      render: (r) => (
        <div className="flex justify-end gap-1">
          {cfg.publicPath && r.published && <a href={cfg.publicPath(r)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-white/5 hover:text-ink" title="View on website"><ExternalLink className="h-4 w-4" /></a>}
          <button type="button" onClick={(e) => togglePublish(r, e)} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-white/5 hover:text-ink" title={r.published ? 'Unpublish' : 'Publish'}>{r.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
          <Link to={`/admin/${name}/${r._id}`} onClick={(e) => e.stopPropagation()} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-white/5 hover:text-ink" title="Edit"><Pencil className="h-4 w-4" /></Link>
          <button type="button" onClick={(e) => { e.stopPropagation(); setToDelete(r); }} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-red-500/10 hover:text-red-400" title="Delete"><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={cfg.title}
        description={cfg.description}
        actions={<>
          {name === 'gallery' && <Button size="sm" variant="secondary" onClick={() => setBulk(true)}><Upload className="h-4 w-4" /> Bulk upload</Button>}
          <Button size="sm" to={`/admin/${name}/new`}><Plus className="h-4 w-4" /> New {cfg.singular.toLowerCase()}</Button>
        </>}
      />
      <Panel>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <SearchBox value={query.q} onChange={(q) => setQuery({ q })} />
          {(cfg.filters || []).map((f) => <FilterSelect key={f.name} label={f.label} value={query[f.name]} options={f.options} onChange={(v) => setQuery({ [f.name]: v })} />)}
          <FilterSelect label="Status" value={query.published} options={[{ value: 'true', label: 'Published' }, { value: 'false', label: 'Draft' }]} onChange={(v) => setQuery({ published: v })} />
        </div>
        <Table columns={columns} rows={data.items} loading={loading} onRowClick={(r) => navigate(`/admin/${name}/${r._id}`)} empty={`No ${cfg.title.toLowerCase()} yet`} />
        <Pagination page={data.page} pages={data.pages} total={data.total} onPage={(page) => setQuery({ page: String(page) })} />
      </Panel>
      <Confirm open={!!toDelete} busy={busy} onClose={() => setToDelete(null)} onConfirm={remove} message={`Delete “${toDelete?.title || toDelete?.name}”? This cannot be undone.`} />
      {name === 'gallery' && <GalleryBulkUpload open={bulk} onClose={() => setBulk(false)} onDone={load} />}
    </>
  );
}
