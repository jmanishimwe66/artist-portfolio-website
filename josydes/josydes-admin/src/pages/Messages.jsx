import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/index.js';
import { Confirm, Empty, Icon, LoadError, PageHead, Status, fmtDate, useToast } from '../components/ui.jsx';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'read', label: 'Read' },
  { id: 'replied', label: 'Replied' },
  { id: 'archived', label: 'Archived' },
];

export default function Messages() {
  const toast = useToast();
  const [status, setStatus] = useState('all');
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState('');
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () => api.listMessages({ status }).then(setMessages).catch((e) => { setError(e.message); setMessages([]); }),
    [status]
  );
  useEffect(() => { load(); }, [load]);

  async function setState(m, next) {
    try {
      await api.updateMessage(m.id, { status: next });
      toast('Message marked as ' + next + '.');
      load();
    } catch (e) { toast(e.message, 'bad'); }
  }

  async function remove() {
    setBusy(true);
    try { await api.deleteMessage(del.id); toast('Message deleted.'); setDel(null); load(); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHead title="Messages" sub="Enquiries sent from the contact page." />

      <div className="tabs" role="tablist" aria-label="Filter messages">
        {FILTERS.map((f) => (
          <button key={f.id} role="tab" aria-selected={status === f.id} className={'tab' + (status === f.id ? ' on' : '')} onClick={() => setStatus(f.id)}>{f.label}</button>
        ))}
      </div>

      {error && <LoadError message={error} />}

      {!messages ? <p className="muted">Loading…</p> : messages.length === 0 ? (
        <Empty icon="chat" title={status === 'all' ? 'No messages yet' : 'Nothing here'}>
          {status === 'all'
            ? 'Messages sent through the contact page appear here once the website is connected to the backend. Nothing is filled in by hand.'
            : 'No messages with this status.'}
        </Empty>
      ) : (
        <ul className="msg-list">
          {messages.map((m) => (
            <li key={m.id} className={'card msg' + (m.status === 'new' ? ' unread' : '')}>
              <div className="msg-head">
                <div className="grow">
                  <strong>{m.name}</strong>
                  <span className="muted small block">{m.email}{m.phone ? ' · ' + m.phone : ''}</span>
                </div>
                <span className="tag">{m.topic || 'General'}</span>
                <Status value={m.status} />
                <span className="muted small nowrap">{fmtDate(m.createdAt)}</span>
              </div>
              <p className="msg-body">{m.message}</p>
              <div className="msg-actions">
                <a className="btn btn-outline btn-sm" href={'mailto:' + m.email + '?subject=' + encodeURIComponent('Re: ' + (m.topic || 'Your message to JOSYDES'))}>
                  <Icon name="reply" size={15} />Reply by email
                </a>
                {m.status === 'new' && <button className="btn btn-ghost btn-sm" onClick={() => setState(m, 'read')}>Mark as read</button>}
                {m.status !== 'replied' && <button className="btn btn-ghost btn-sm" onClick={() => setState(m, 'replied')}>Mark as replied</button>}
                {m.status !== 'archived' && <button className="btn btn-ghost btn-sm" onClick={() => setState(m, 'archived')}>Archive</button>}
                <button className="icon-btn danger ml-auto" onClick={() => setDel(m)} aria-label={'Delete message from ' + m.name} title="Delete"><Icon name="trash" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {del && <Confirm title="Delete message" busy={busy} message={`Delete the message from ${del.name}?`} onConfirm={remove} onClose={() => setDel(null)} />}
    </>
  );
}
