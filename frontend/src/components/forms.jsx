import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { CircleCheck, AlertTriangle } from 'lucide-react';
import { cx } from '../utils/format';
import { emailError, phoneError } from '../utils/contact';

const URL_RE = /^https?:\/\/[^\s]+$/i;

/** rules: { field: { required, email, phone, url, min, max, label } } — mirrors backend validation. */
export function validateFields(values, rules) {
  const errors = {};
  for (const [k, r] of Object.entries(rules)) {
    const v = String(values[k] ?? '').trim();
    const label = r.label || k;
    if (!v) { if (r.required) errors[k] = `${label} is required`; continue; }
    const bad = (r.email && emailError(v)) || (r.phone && phoneError(v));
    if (bad) errors[k] = bad;
    else if (r.url && !URL_RE.test(v)) errors[k] = 'Enter a valid URL starting with http(s)://';
    else if (r.min && v.length < r.min) errors[k] = `${label} must be at least ${r.min} characters`;
    else if (r.max && v.length > r.max) errors[k] = `${label} must be under ${r.max} characters`;
  }
  return errors;
}

export function useForm(initial, rules) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  const set = useCallback((name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  }, []);
  // Email and phone are checked as soon as the visitor leaves the field; an empty field waits for submit.
  const check = (name) => {
    if (!String(values[name] ?? '').trim()) return;
    const error = validateFields(values, { [name]: rules[name] })[name];
    setErrors((e) => ({ ...e, [name]: error }));
  };
  const bind = (name) => ({
    name, value: values[name] ?? '', onChange: (e) => set(name, e.target.value), error: errors[name],
    ...(rules[name]?.email && { maxLength: 160, inputMode: 'email', onBlur: () => check(name) }),
    ...(rules[name]?.phone && { maxLength: 20, inputMode: 'tel', onBlur: () => check(name) }),
  });

  const submit = (fn) => async (e) => {
    e?.preventDefault();
    const errs = validateFields(values, rules);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setStatus({ state: 'error', message: 'Please correct the highlighted fields.' });
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    setStatus({ state: 'loading', message: '' });
    try {
      const message = await fn(values);
      setStatus({ state: 'success', message: message || '' });
    } catch (err) {
      if (err.details) setErrors(err.details);
      setStatus({ state: 'error', message: err.message || 'Something went wrong. Please try again.' });
    }
  };
  const reset = () => { setValues(initial); setErrors({}); setStatus({ state: 'idle', message: '' }); };
  return { values, set, bind, errors, setErrors, status, setStatus, submit, reset };
}

export function Field({ label, error, hint, required, as = 'input', options, className, children, ...props }) {
  const id = useId();
  const describedBy = [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
  const common = { id, 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': describedBy, required, className: 'field', ...props };
  let control;
  if (as === 'textarea') control = <textarea rows={5} {...common} />;
  else if (as === 'select') {
    control = (
      <select {...common}>
        <option value="">{props.placeholder || 'Select…'}</option>
        {options?.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
    );
  } else control = <input {...common} />;
  return (
    <div className={className}>
      {label && <label htmlFor={id} className="label">{label}{required && <span className="text-brand" aria-hidden="true"> *</span>}</label>}
      {children || control}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}

/** Hidden field that bots fill and humans never see. */
export function Honeypot({ value, onChange }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" value={value || ''} onChange={(e) => onChange(e.target.value)} /></label>
    </div>
  );
}

export function FormAlert({ status }) {
  if (status.state !== 'error' || !status.message) return null;
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 light:text-red-700">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {status.message}
    </div>
  );
}

export function FormSuccess({ title, children, action, className }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); ref.current?.focus({ preventScroll: true }); }, []);
  return (
    <div ref={ref} tabIndex={-1} role="status" className={cx('flex flex-col items-center gap-4 rounded-3xl border border-emerald-500/30 outline-none bg-emerald-500/5 px-6 py-12 text-center', className)}>
      <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-400"><CircleCheck className="h-7 w-7" /></span>
      <h3 className="text-2xl font-semibold">{title}</h3>
      <div className="max-w-md text-muted">{children}</div>
      {action}
    </div>
  );
}
