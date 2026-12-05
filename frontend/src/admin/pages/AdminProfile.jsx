import { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { Button } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { api, tokenStore } from '../../services/api';
import { fmtDateTime } from '../../utils/format';
import { Modal, PageHeader, Panel, StatusPill, useToast } from '../components/ui';

function Admins() {
  const toast = useToast();
  const { admin: me } = useAuth();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'editor' });
  const load = () => api('/admin/admins').then((r) => setItems(r.items)).catch((e) => toast(e.message, 'error'));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const create = async (e) => {
    e.preventDefault();
    try { await api('/admin/admins', { method: 'POST', body: form }); toast('Admin created'); setOpen(false); setForm({ name: '', email: '', password: '', role: 'editor' }); load(); } catch (err) { toast(err.message, 'error'); }
  };
  const update = async (a, body) => { try { await api(`/admin/admins/${a._id}`, { method: 'PATCH', body }); toast('Updated'); load(); } catch (err) { toast(err.message, 'error'); } };
  return (
    <Panel className="p-6 lg:col-span-2">
      <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Admin users</h2><Button size="sm" variant="secondary" onClick={() => setOpen(true)}><UserPlus className="h-4 w-4" /> Add admin</Button></div>
      <ul className="divide-y divide-line">
        {items.map((a) => (
          <li key={a._id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
            <div className="min-w-0 flex-1"><p className="font-medium">{a.name} {a._id === me._id && <span className="text-muted">(you)</span>}</p><p className="text-xs text-muted">{a.email} · last sign-in {a.lastLoginAt ? fmtDateTime(a.lastLoginAt) : 'never'}</p></div>
            <select className="field h-9 w-auto py-0 text-xs" value={a.role} disabled={a._id === me._id} onChange={(e) => update(a, { role: e.target.value })} aria-label="Role"><option value="editor">Editor</option><option value="superadmin">Super admin</option></select>
            <StatusPill status={a.active ? 'confirmed' : 'cancelled'} />
            {a._id !== me._id && <Button size="sm" variant="ghost" onClick={() => update(a, { active: !a.active })}>{a.active ? 'Deactivate' : 'Activate'}</Button>}
          </li>
        ))}
      </ul>
      <Modal open={open} onClose={() => setOpen(false)} title="Add admin" size="sm">
        <form onSubmit={create} className="space-y-4">
          <label className="block"><span className="label">Name</span><input className="field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="block"><span className="label">Email</span><input type="email" className="field" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="block"><span className="label">Temporary password</span><input type="password" className="field" required minLength={10} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" /></label>
          <label className="block"><span className="label">Role</span><select className="field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="editor">Editor — manage content and submissions</option><option value="superadmin">Super admin — also manage admins and delete records</option></select></label>
          <Button type="submit" className="w-full">Create admin</Button>
        </form>
      </Modal>
    </Panel>
  );
}

export default function AdminProfile() {
  const { admin, setAdmin } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(admin.name);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState('');

  const saveName = async (e) => { e.preventDefault(); setBusy('name'); try { const r = await api('/auth/profile', { method: 'PATCH', body: { name } }); setAdmin(r.admin); toast('Profile updated'); } catch (err) { toast(err.message, 'error'); } finally { setBusy(''); } };
  const changePw = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) { toast('New passwords do not match', 'error'); return; }
    setBusy('pw');
    try {
      const r = await api('/auth/change-password', { method: 'POST', body: pw });
      tokenStore.set(r.token, !!localStorage.getItem('cz-admin-token'));
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      toast('Password changed. Other sessions were signed out.');
    } catch (err) { toast(err.message, 'error'); } finally { setBusy(''); }
  };

  return (
    <>
      <PageHeader title="Admin Profile" description={`Signed in as ${admin.email} (${admin.role === 'superadmin' ? 'Super admin' : 'Editor'})`} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel className="p-6">
          <h2 className="mb-5 font-semibold">Your details</h2>
          <form onSubmit={saveName} className="space-y-4">
            <label className="block"><span className="label">Name</span><input className="field" value={name} onChange={(e) => setName(e.target.value)} required /></label>
            <label className="block"><span className="label">Email</span><input className="field opacity-60" value={admin.email} disabled /></label>
            <Button size="sm" type="submit" loading={busy === 'name'}>Save</Button>
          </form>
        </Panel>
        <Panel className="p-6">
          <h2 className="mb-5 font-semibold">Change password</h2>
          <form onSubmit={changePw} className="space-y-4">
            <label className="block"><span className="label">Current password</span><input type="password" className="field" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" required /></label>
            <label className="block"><span className="label">New password</span><input type="password" className="field" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" minLength={10} required /></label>
            <label className="block"><span className="label">Confirm new password</span><input type="password" className="field" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" required /></label>
            <p className="text-xs text-muted">At least 10 characters, with letters and numbers.</p>
            <Button size="sm" type="submit" loading={busy === 'pw'}>Change password</Button>
          </form>
        </Panel>
        {admin.role === 'superadmin' && <Admins />}
      </div>
    </>
  );
}
