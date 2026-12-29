'use client';

import { useState, type FormEvent } from 'react';

export default function ContactForm() {
  const [status, setStatus] = useState('');
  const busy = status === 'Sending…';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setStatus('Sending…');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify(fields), signal: AbortSignal.timeout(20000),
      });
      if (!response.ok || !(await response.json()).success) throw new Error();
      form.reset();
      setStatus('Message sent. Thank you.');
    } catch {
      setStatus('Could not confirm delivery. Please try again or contact me on LinkedIn.');
    }
  }

  return <form onSubmit={submit} onInput={() => setStatus('')}>
    <label>Name<input name="name" autoComplete="name" disabled={busy} required/></label>
    <label>Email<input name="email" type="email" autoComplete="email" disabled={busy} required/></label>
    <label>Subject (optional)<input name="subject" disabled={busy}/></label>
    <label>Message<textarea name="message" rows={4} disabled={busy} required/></label>
    <button className="action" disabled={busy} aria-busy={busy}>{busy ? 'Sending…' : 'Send message'}</button>
    <div role="status">{status}</div>
  </form>;
}
