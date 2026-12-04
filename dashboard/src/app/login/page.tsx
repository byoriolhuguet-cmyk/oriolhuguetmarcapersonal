'use client';
import { useState } from 'react';
import { BASE } from '@/lib/store';

export default function Login() {
  const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const r = await fetch(`${BASE}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
      if (r.ok) { location.href = BASE; return; }
      setErr((await r.json()).error || 'Error');
    } catch { setErr('Sin conexión.'); }
    setBusy(false);
  }
  return (
    <div className="login">
      <form onSubmit={submit}>
        <div><div className="muted small" style={{ letterSpacing: '.14em', textTransform: 'uppercase' }}>Privado</div><h1>Oriol · Panel</h1></div>
        <input className="input" type="password" autoFocus autoComplete="current-password" placeholder="Contraseña" value={pw} onChange={(e) => setPw(e.target.value)} />
        <div className="err" role="alert">{err}</div>
        <button className="btn primary" disabled={busy || !pw} style={{ justifyContent: 'center' }}>{busy ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </div>
  );
}
