import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { Button, PageLoader } from '../../components/ui';
import { api } from '../../services/api';
import { clearFetchCache } from '../../hooks/useFetch';
import { FieldGrid } from '../components/fields';
import { PageHeader, Panel, useToast } from '../components/ui';

/** Edit a singleton document (company profile / website settings). */
export default function SingletonForm({ path, title, description, fields, transform = (v) => v }) {
  const toast = useToast();
  const [values, setValues] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { api(path).then(setValues).catch((e) => toast(e.message, 'error')); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { setValues(await api(path, { method: 'PUT', body: transform(values) })); clearFetchCache(); toast('Saved — changes are live on the website'); } catch (err) { toast(err.message, 'error'); } finally { setSaving(false); }
  };
  if (!values) return <PageLoader />;
  return (
    <form onSubmit={save} noValidate>
      <PageHeader title={title} description={description} actions={<Button size="sm" type="submit" loading={saving}><Save className="h-4 w-4" /> Save</Button>} />
      <Panel className="p-6 sm:p-8"><FieldGrid fields={fields} values={values} onChange={setValues} /></Panel>
      <div className="sticky bottom-4 mt-6 flex justify-end"><Button type="submit" loading={saving} className="shadow-soft"><Save className="h-4 w-4" /> Save changes</Button></div>
    </form>
  );
}
