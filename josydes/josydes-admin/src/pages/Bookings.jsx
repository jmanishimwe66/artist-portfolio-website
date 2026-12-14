import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/index.js';
import { Confirm, Empty, Field, Icon, LoadError, Modal, PageHead, Status, fmtDate, fmtMoney, useToast } from '../components/ui.jsx';

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];
const CHANNEL_LABELS = { email: 'Email', whatsapp: 'WhatsApp', both: 'Email and WhatsApp' };
const channelLabel = (value) => CHANNEL_LABELS[value] || 'Email';
const FILTERS = [{ id: 'all', label: 'All bookings' }, ...STATUSES.map((s) => ({ id: s, label: s[0].toUpperCase() + s.slice(1) }))];

function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fmtSlotTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function BookingDetail({ booking, slots, onSaved, onClose }) {
  const toast = useToast();
  const [status, setStatus] = useState(booking.status || 'pending');
  const [mode, setMode] = useState(booking.mode || 'online');
  const [slotId, setSlotId] = useState(booking.slotId || '');
  const [note, setNote] = useState(booking.note || '');
  const [busy, setBusy] = useState(false);

  const selectableSlots = (slots || []).filter((s) => s.available || s.id === booking.slotId);

  async function save() {
    setBusy(true);
    try {
      await api.updateBooking(booking.id, {
        status,
        mode,
        slotId: slotId && slotId !== booking.slotId ? slotId : undefined,
        note: note.trim(),
      });
      toast('Booking ' + booking.ref + ' updated.');
      onSaved();
    } catch (e) { toast(e.message, 'bad'); setBusy(false); }
  }

  return (
    <Modal title={'Booking ' + booking.ref} onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Close</button>
        <button className="btn btn-dark" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save booking'}</button>
      </>}>
      <div className="detail-grid">
        <div>
          <h3 className="detail-title">Person</h3>
          <p className="mb-0"><strong>{booking.name}</strong></p>
          <p className="mb-0"><a className="text-link" href={'mailto:' + booking.email}>{booking.email}</a></p>
          {booking.phone && <p className="mb-0">{booking.phone}</p>}
          <div className="btn-row mt-3">
            <a className="btn btn-outline btn-sm" href={'mailto:' + booking.email + '?subject=' + encodeURIComponent('Your JOSYDES booking ' + booking.ref)}>
              <Icon name="mail" size={15} />Email person
            </a>
            {booking.phone && (
              <a className="btn btn-wa btn-sm" target="_blank" rel="noopener noreferrer"
                href={api.whatsAppLink(booking.phone, 'Hello ' + (booking.name || '') + ', about your JOSYDES booking ' + booking.ref + '.')}>
                <Icon name="whatsapp" size={15} />WhatsApp person
              </a>
            )}
          </div>
        </div>
        <div>
          <h3 className="detail-title">Session</h3>
          <p className="mb-0">{booking.session}</p>
          <p className="mb-0 muted small">{booking.mode === 'in-person' ? 'In person' : 'Online'} · {fmtMoney(booking.price, 'FRw')}</p>
          <p className="mb-0 muted small">Booked {fmtDate(booking.createdAt)}</p>
        </div>
      </div>

      <h3 className="detail-title mt-4">Customer communication</h3>
      <p className="mb-1">Preferred channel: <strong>{channelLabel(booking.contactMethod)}</strong></p>
      <div className="channel-row">
        <span className="channel-note">Email notification</span><Status value={booking.emailStatus} />
        <span className="channel-note">WhatsApp message</span><Status value={booking.whatsappStatus} />
      </div>

      {booking.notes && (
        <>
          <h3 className="detail-title mt-4">What they shared</h3>
          <p className="quote">{booking.notes}</p>
        </>
      )}

      <div className="field mt-4">
        <label htmlFor="b-slot">Time slot</label>
        <select id="b-slot" value={slotId} onChange={(e) => setSlotId(e.target.value)}>
          {selectableSlots.map((s) => (
            <option key={s.id} value={s.id}>
              {fmtDate(s.beginTime)} · {fmtSlotTime(s.beginTime)}–{fmtSlotTime(s.endTime)}{s.id === booking.slotId ? ' (current)' : ''}
            </option>
          ))}
        </select>
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="b-status">Status</label>
          <select id="b-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="b-mode">Format</label>
          <select id="b-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="online">Online</option>
            <option value="in-person">In person</option>
          </select>
        </div>
      </div>
      <div className="field mb-0">
        <label htmlFor="b-note">Internal note</label>
        <textarea id="b-note" rows="2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only staff can see this." />
      </div>
    </Modal>
  );
}

function SessionForm({ session, onClose, onSaved }) {
  const toast = useToast();
  const editing = !!session;
  const initialRwf = session && session.price && typeof session.price === 'object' ? session.price.rwf : (session ? session.price : 0);
  const initialUsd = session && session.price && typeof session.price === 'object' && session.price.usd != null ? session.price.usd : '';

  const [f, setF] = useState(session ? { ...session, priceRwf: initialRwf ?? 0, priceUsd: initialUsd } : {
    name: '', minutes: 60, priceRwf: 0, priceUsd: '', blurb: '', active: true,
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    if (!String(f.name).trim()) { setError('Give the session a name.'); return; }
    if (Number(f.minutes) <= 0) { setError('Length must be greater than 0 minutes.'); return; }
    setBusy(true);
    try {
      const price = {
        rwf: Math.round(Number(f.priceRwf) || 0),
        usd: f.priceUsd === '' || f.priceUsd === null ? null : Number(f.priceUsd),
      };
      const data = { name: f.name.trim(), minutes: Number(f.minutes), price, blurb: f.blurb || '', active: !!f.active };
      if (editing) await api.updateSession(session.id, data); else await api.createSession(data);
      toast(editing ? 'Session updated.' : 'Session added.');
      onSaved();
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <Modal title={editing ? 'Edit session' : 'Add session'} onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-dark" form="session-form" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </>}>
      <form id="session-form" onSubmit={save} noValidate>
        {error && <div className="alert" role="alert">{error}</div>}
        <Field id="s-name" label="Name">
          <input id="s-name" value={f.name} onChange={set('name')} />
        </Field>
        <Field id="s-min" label="Length (minutes)">
          <input id="s-min" type="number" min="1" value={f.minutes} onChange={set('minutes')} />
        </Field>
        <div className="grid-2">
          <Field id="s-rwf" label="Price (FRw, 0 = free)">
            <input id="s-rwf" type="number" min="0" step="100" value={f.priceRwf} onChange={set('priceRwf')} />
          </Field>
          <Field id="s-usd" label="Price (USD, optional)">
            <input id="s-usd" type="number" min="0" step="0.01" placeholder="Optional" value={f.priceUsd} onChange={set('priceUsd')} />
          </Field>
        </div>
        <Field id="s-blurb" label="Short description">
          <textarea id="s-blurb" rows="3" value={f.blurb} onChange={set('blurb')} />
        </Field>
        <label className="check">
          <input type="checkbox" checked={!!f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} />
          <span>Bookable on the website</span>
        </label>
      </form>
    </Modal>
  );
}

function SlotForm({ slot, onClose, onSaved }) {
  const toast = useToast();
  const editing = !!slot;
  const [beginLocal, setBeginLocal] = useState(slot ? toLocalInput(slot.beginTime) : '');
  const [endLocal, setEndLocal] = useState(slot ? toLocalInput(slot.endTime) : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (!beginLocal || !endLocal) { setError('Choose both start and end date/time.'); return; }
    const beginTime = new Date(beginLocal).toISOString();
    const endTime = new Date(endLocal).toISOString();
    if (endTime <= beginTime) { setError('End time must be after start time.'); return; }
    setBusy(true);
    try {
      if (editing) await api.updateSlot(slot.id, { beginTime, endTime });
      else await api.createSlot({ beginTime, endTime });
      toast(editing ? 'Slot updated.' : 'Slot added.');
      onSaved();
    } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <Modal title={editing ? 'Edit time slot' : 'Add time slot'} onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-dark" form="slot-form" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save slot'}</button>
      </>}>
      <form id="slot-form" onSubmit={save} noValidate>
        {error && <div className="alert" role="alert">{error}</div>}
        <Field id="sl-begin" label="Start date and time">
          <input id="sl-begin" type="datetime-local" value={beginLocal} onChange={(e) => setBeginLocal(e.target.value)} />
        </Field>
        <Field id="sl-end" label="End date and time">
          <input id="sl-end" type="datetime-local" value={endLocal} onChange={(e) => setEndLocal(e.target.value)} />
        </Field>
      </form>
    </Modal>
  );
}

export default function Bookings() {
  const toast = useToast();
  const [tab, setTab] = useState('bookings');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [bookings, setBookings] = useState(null);
  const [sessions, setSessions] = useState(null);
  const [slots, setSlots] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);
  const [sessionForm, setSessionForm] = useState(null);
  const [slotForm, setSlotForm] = useState(null);
  const [delBooking, setDelBooking] = useState(null);
  const [delSession, setDelSession] = useState(null);
  const [delSlot, setDelSlot] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () => api.listBookings({ search, status }).then(setBookings).catch((e) => { setError(e.message); setBookings([]); }),
    [search, status]
  );
  const loadSessions = useCallback(() => api.listSessions().then(setSessions).catch((e) => { setError(e.message); setSessions([]); }), []);
  const loadSlots = useCallback(() => api.listSlots().then(setSlots).catch((e) => { setError(e.message); setSlots([]); }), []);

  useEffect(() => {
    const t = setTimeout(load, search ? 200 : 0);
    return () => clearTimeout(t);
  }, [load, search]);
  useEffect(() => { loadSessions(); loadSlots(); }, [loadSessions, loadSlots]);

  async function quick(b, next) {
    try {
      await api.updateBooking(b.id, { status: next });
      toast(b.name + '’s booking is ' + next + '.');
      load();
      loadSlots();
    } catch (e) { toast(e.message, 'bad'); }
  }

  async function removeBooking() {
    setBusy(true);
    try { await api.deleteBooking(delBooking.id); toast('Booking deleted.'); setDelBooking(null); load(); loadSlots(); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  }

  async function removeSession() {
    setBusy(true);
    try { await api.deleteSession(delSession.id); toast('Session deleted.'); setDelSession(null); loadSessions(); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  }

  async function removeSlot() {
    setBusy(true);
    try { await api.deleteSlot(delSlot.id); toast('Slot deleted.'); setDelSlot(null); loadSlots(); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHead title="Bookings" sub="Wellness sessions booked through the website, sessions you offer, and bookable time slots.">
        {tab === 'slots' ? (
          <button className="btn btn-dark" onClick={() => setSlotForm('new')}><Icon name="plus" size={17} />Add slot</button>
        ) : (
          <button className="btn btn-dark" onClick={() => setSessionForm('new')}><Icon name="plus" size={17} />Add session</button>
        )}
      </PageHead>

      <div className="tabs" role="tablist" aria-label="Bookings, sessions, or time slots">
        <button role="tab" aria-selected={tab === 'bookings'} className={'tab' + (tab === 'bookings' ? ' on' : '')} onClick={() => setTab('bookings')}>Bookings</button>
        <button role="tab" aria-selected={tab === 'sessions'} className={'tab' + (tab === 'sessions' ? ' on' : '')} onClick={() => setTab('sessions')}>Sessions and prices</button>
        <button role="tab" aria-selected={tab === 'slots'} className={'tab' + (tab === 'slots' ? ' on' : '')} onClick={() => setTab('slots')}>Time slots</button>
      </div>

      {error && <LoadError message={error} />}

      {tab === 'bookings' ? (
        <>
          <div className="toolbar">
            <div className="search">
              <Icon name="search" size={17} />
              <input type="search" placeholder="Search by reference, name, email or session" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search bookings" />
            </div>
            <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
              {FILTERS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </div>

          {!bookings ? <p className="muted">Loading…</p> : bookings.length === 0 ? (
            <Empty icon="calendar" title={search || status !== 'all' ? 'No bookings match this filter' : 'No bookings yet'}>
              {search || status !== 'all'
                ? 'Try another status or clear the search.'
                : 'Bookings made on the wellness page appear here automatically.'}
            </Empty>
          ) : (
            <div className="card table-card">
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Date and time</th><th>Person</th><th>Session</th><th>Format</th><th>Channel</th><th>Status</th><th>Booked</th><th className="right">Actions</th></tr></thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="nowrap"><strong>{fmtDate(b.slotBeginTime || b.date)}</strong><span className="muted small block">{b.time || fmtSlotTime(b.slotBeginTime)}</span></td>
                        <td>
                          <strong className="cell-title">{b.name}</strong>
                          <span className="muted small block">{b.email}</span>
                        </td>
                        <td>{b.session}</td>
                        <td className="cap">{b.mode || 'online'}</td>
                        <td className="nowrap"><span className="tag">{channelLabel(b.contactMethod)}</span></td>
                        <td><Status value={b.status} /></td>
                        <td className="nowrap muted">{fmtDate(b.createdAt)}</td>
                        <td className="right nowrap">
                          <button className="icon-btn" onClick={() => setOpen(b)} aria-label={'View booking ' + b.ref} title="View and update"><Icon name="eye" /></button>
                          {b.status !== 'confirmed' && b.status !== 'completed' && (
                            <button className="icon-btn" onClick={() => quick(b, 'confirmed')} aria-label={'Confirm ' + b.name} title="Confirm"><Icon name="check" /></button>
                          )}
                          {b.status !== 'cancelled' && (
                            <button className="icon-btn" onClick={() => quick(b, 'cancelled')} aria-label={'Cancel ' + b.name} title="Cancel"><Icon name="pause" /></button>
                          )}
                          <button className="icon-btn danger" onClick={() => setDelBooking(b)} aria-label={'Delete booking ' + b.ref} title="Delete"><Icon name="trash" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : tab === 'sessions' ? (
        !sessions ? <p className="muted">Loading…</p> : (
          <div className="card table-card">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Session</th><th>Length</th><th>Price</th><th>Bookable</th><th className="right">Actions</th></tr></thead>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={s.id}>
                      <td><strong className="cell-title">{s.name}</strong><span className="muted small block">{s.blurb}</span></td>
                      <td className="nowrap">{s.minutes} min</td>
                      <td className="nowrap">
                        {s.price && (typeof s.price === 'object' ? s.price.rwf > 0 : s.price > 0)
                          ? <><strong>{fmtMoney(s.price, 'FRw')}</strong>{typeof s.price === 'object' && s.price.usd != null && <span className="muted small block">${Number(s.price.usd).toFixed(2)}</span>}</>
                          : 'Free'}
                      </td>
                      <td><Status value={s.active === false ? 'no' : 'yes'} /></td>
                      <td className="right nowrap">
                        <button className="icon-btn" onClick={() => setSessionForm(s)} aria-label={'Edit ' + s.name} title="Edit"><Icon name="edit" /></button>
                        <button className="icon-btn danger" onClick={() => setDelSession(s)} aria-label={'Delete ' + s.name} title="Delete"><Icon name="trash" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        !slots ? <p className="muted">Loading…</p> : slots.length === 0 ? (
          <Empty icon="calendar" title="No time slots yet" action={<button className="btn btn-dark" onClick={() => setSlotForm('new')}>Add slot</button>}>
            Add bookable time windows so customers can schedule wellness sessions.
          </Empty>
        ) : (
          <div className="card table-card">
            <div className="table-wrap">
              <table>
                <thead><tr><th>Date</th><th>Window</th><th>Availability</th><th className="right">Actions</th></tr></thead>
                <tbody>
                  {slots.map((sl) => (
                    <tr key={sl.id}>
                      <td className="nowrap"><strong>{fmtDate(sl.beginTime)}</strong></td>
                      <td className="nowrap">{fmtSlotTime(sl.beginTime)} – {fmtSlotTime(sl.endTime)}</td>
                      <td><Status value={sl.available ? 'active' : 'cancelled'} /></td>
                      <td className="right nowrap">
                        <button className="icon-btn" onClick={() => setSlotForm(sl)} aria-label="Edit slot" title="Edit"><Icon name="edit" /></button>
                        <button className="icon-btn danger" disabled={!sl.available} onClick={() => setDelSlot(sl)} aria-label="Delete slot" title={sl.available ? 'Delete' : 'Booked slot cannot be deleted'}><Icon name="trash" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {open && <BookingDetail booking={open} slots={slots} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); load(); loadSlots(); }} />}
      {sessionForm && (
        <SessionForm session={sessionForm === 'new' ? null : sessionForm}
          onClose={() => setSessionForm(null)}
          onSaved={() => { setSessionForm(null); loadSessions(); }} />
      )}
      {slotForm && (
        <SlotForm slot={slotForm === 'new' ? null : slotForm}
          onClose={() => setSlotForm(null)}
          onSaved={() => { setSlotForm(null); loadSlots(); }} />
      )}
      {delBooking && <Confirm title="Delete booking" busy={busy} message={`Delete ${delBooking.name}’s booking (${delBooking.ref})?`} onConfirm={removeBooking} onClose={() => setDelBooking(null)} />}
      {delSession && <Confirm title="Delete session" busy={busy} message={`Delete “${delSession.name}”? People will no longer be able to book it on the website.`} onConfirm={removeSession} onClose={() => setDelSession(null)} />}
      {delSlot && <Confirm title="Delete slot" busy={busy} message={`Delete the slot on ${fmtDate(delSlot.beginTime)} (${fmtSlotTime(delSlot.beginTime)})?`} onConfirm={removeSlot} onClose={() => setDelSlot(null)} />}
    </>
  );
}
