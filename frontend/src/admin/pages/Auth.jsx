import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { Button } from '../../components/ui';
import Particles from '../../components/Particles';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { useSeo } from '../../hooks/useSeo';

function Shell({ title, subtitle, children }) {
  useSeo({ title, noindex: true });
  return (
    <div className="dark relative grid min-h-screen place-items-center overflow-hidden bg-bg px-4 text-ink">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,106,0,.25),transparent_60%)]" />
      <Particles />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center"><Logo to="/" size="h-12" /></div>
        <div className="rounded-3xl border border-line bg-card/90 p-8 shadow-soft backdrop-blur">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand"><Lock className="h-5 w-5" /></span>
          <h1 className="mt-5 text-center font-display text-2xl font-semibold">{title}</h1>
          {subtitle && <p className="mt-1.5 text-center text-sm text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

function PasswordInput({ id, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} type={show ? 'text' : 'password'} className="field pr-11" value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} required />
      <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
    </div>
  );
}

export function Login() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [state, setState] = useState({ busy: false, error: '' });
  if (admin) return <Navigate to={location.state?.from || '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, error: '' });
    try { await login(email, password, remember); navigate(location.state?.from || '/admin', { replace: true }); } catch (err) { setState({ busy: false, error: err.message }); }
  };
  return (
    <Shell title="Admin sign in" subtitle="CENIZAS content management">
      <form onSubmit={submit} className="space-y-5">
        <div><label htmlFor="email" className="label">Email</label><input id="email" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></div>
        <div><label htmlFor="password" className="label">Password</label><PasswordInput id="password" value={password} onChange={setPassword} autoComplete="current-password" /></div>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-muted"><input type="checkbox" className="h-4 w-4 accent-[#FF6A00]" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Keep me signed in</label>
          <Link to="/admin/forgot-password" className="text-brand2 hover:underline">Forgot password?</Link>
        </div>
        {state.error && <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{state.error}</p>}
        <Button type="submit" loading={state.busy} className="w-full">Sign in</Button>
      </form>
    </Shell>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ busy: false, message: '', error: '' });
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true });
    try { const r = await api('/auth/forgot-password', { method: 'POST', body: { email }, auth: false }); setState({ message: r.message }); } catch (err) { setState({ error: err.message }); }
  };
  return (
    <Shell title="Reset your password" subtitle="We'll email you a link to set a new password.">
      {state.message ? <p className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{state.message}</p> : (
        <form onSubmit={submit} className="space-y-5">
          <div><label htmlFor="email" className="label">Email</label><input id="email" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          {state.error && <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{state.error}</p>}
          <Button type="submit" loading={state.busy} className="w-full">Send reset link</Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm"><Link to="/admin/login" className="text-brand2 hover:underline">Back to sign in</Link></p>
    </Shell>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [state, setState] = useState({ busy: false, message: '', error: '' });
  const submit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { setState({ error: 'Passwords do not match' }); return; }
    setState({ busy: true });
    try { const r = await api('/auth/reset-password', { method: 'POST', body: { token: params.get('token'), email: params.get('email'), password }, auth: false }); setState({ message: r.message }); } catch (err) { setState({ error: err.message }); }
  };
  return (
    <Shell title="Choose a new password" subtitle="At least 10 characters, with letters and numbers.">
      {state.message ? (
        <div className="space-y-5"><p className="rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{state.message}</p><Button to="/admin/login" className="w-full">Sign in</Button></div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div><label htmlFor="pw" className="label">New password</label><PasswordInput id="pw" value={password} onChange={setPassword} autoComplete="new-password" /></div>
          <div><label htmlFor="pw2" className="label">Confirm password</label><PasswordInput id="pw2" value={confirm} onChange={setConfirm} autoComplete="new-password" /></div>
          {state.error && <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">{state.error}</p>}
          <Button type="submit" loading={state.busy} className="w-full">Update password</Button>
        </form>
      )}
    </Shell>
  );
}
