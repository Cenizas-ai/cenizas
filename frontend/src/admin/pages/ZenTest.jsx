import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { Button } from '../../components/ui';
import { api } from '../../services/api';
import { renderMarkdown } from '../../utils/markdown';
import { Panel } from '../components/ui';

/** Lets admins try Zen against the current knowledge base before visitors do. */
export default function ZenTest() {
  const [q, setQ] = useState('');
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState(null);
  useEffect(() => { api('/zen/status').then((s) => setMode(s.mode)).catch(() => {}); }, []);
  const ask = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    setBusy(true);
    try { const r = await api('/admin/zen/test', { method: 'POST', body: { message: q } }); setLog((l) => [{ q, a: r.reply, mode: r.mode }, ...l]); setQ(''); } catch (err) { setLog((l) => [{ q, a: err.message, error: true }, ...l]); } finally { setBusy(false); }
  };
  return (
    <Panel className="mt-6 p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Test Zen</h2>
        {mode && <span className="text-xs text-muted">Mode: <strong className="text-ink">{mode === 'ai' ? 'AI (Claude) + knowledge base' : 'Knowledge base only — set ANTHROPIC_API_KEY to enable AI answers'}</strong></span>}
      </div>
      <form onSubmit={ask} className="flex gap-2">
        <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask a question as a visitor would…" maxLength={800} />
        <Button type="submit" loading={busy}><Send className="h-4 w-4" /></Button>
      </form>
      <div className="mt-5 space-y-4">
        {log.map((x, i) => (
          <div key={i} className="rounded-2xl border border-line bg-bg2 p-4 text-sm">
            <p className="font-medium">Q: {x.q}</p>
            <div className={`chat-md mt-2 ${x.error ? 'text-red-300' : 'text-muted'}`} dangerouslySetInnerHTML={{ __html: renderMarkdown(x.a) }} />
            {x.mode && <p className="mt-2 text-[11px] uppercase tracking-wider text-muted/70">{x.mode}</p>}
          </div>
        ))}
      </div>
    </Panel>
  );
}
