import { useEffect, useMemo, useRef, useState } from 'react';
import { usePageTitle } from '../router.jsx';
import Field from '../components/Field.jsx';
import Accordion from '../components/Accordion.jsx';
import Icon from '../components/Icon.jsx';
import Photo from '../components/Photo.jsx';
import { contact, images, wellnessFaq } from '../data/site.js';
import { money } from '../utils.js';
import { createBooking, getCustomerUser, listSessions, listSlots } from '../api.js';

const pad = (n) => String(n).padStart(2, '0');
const dateKey = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const fmtTime = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const longDate = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function downloadIcs(session, slot, mode, ref) {
  const start = new Date(slot.beginTime);
  const end = new Date(slot.endTime);
  const f = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//JOSYDES//Wellness//EN', 'BEGIN:VEVENT',
    `UID:${ref}@josydes`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
    `SUMMARY:JOSYDES ${session.name}`, `DESCRIPTION:Booking reference ${ref} (${mode})`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'josydes-session.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const STEPS = ['Session', 'Date and time', 'Your details', 'Confirmed'];
const EMPTY_FORM = { name: '', email: '', phone: '', notes: '' };
const CHANNELS = [
  { id: 'email', label: 'Email', hint: 'We email the owner your booking.' },
  { id: 'whatsapp', label: 'WhatsApp', hint: 'You send the booking in WhatsApp.' },
  { id: 'both', label: 'Both', hint: 'Email the owner and send on WhatsApp.' },
];

function Booking() {
  const [sessions, setSessions] = useState(null);
  const [slots, setSlots] = useState(null);
  const [loadError, setLoadError] = useState('');

  const [step, setStep] = useState(1);
  const [sessionId, setSessionId] = useState(null);
  const [mode, setMode] = useState('online');
  const [selectedDate, setSelectedDate] = useState(null);
  const [slotId, setSlotId] = useState(null);
  const [method, setMethod] = useState('email');
  const [form, setForm] = useState(() => {
    const u = getCustomerUser();
    return u ? { ...EMPTY_FORM, name: u.name || '', email: u.email || '' } : EMPTY_FORM;
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const box = useRef(null);

  const loadData = () => {
    const nowIso = new Date().toISOString();
    Promise.all([
      listSessions({ active: true }),
      listSlots({ availableOnly: false, from: nowIso }),
    ])
      .then(([sess, sl]) => { setSessions(sess); setSlots(sl); setLoadError(''); })
      .catch((err) => { setLoadError(err.message); setSessions([]); setSlots([]); });
  };

  useEffect(() => { loadData(); }, []);

  const slotsByDay = useMemo(() => {
    const map = new Map();
    (slots || []).forEach((s) => {
      const k = dateKey(s.beginTime);
      if (!map.has(k)) map.set(k, { key: k, date: new Date(s.beginTime), slots: [] });
      map.get(k).slots.push(s);
    });
    return Array.from(map.values());
  }, [slots]);

  const session = (sessions || []).find((s) => s.id === sessionId);
  const dayGroup = slotsByDay.find((g) => g.key === selectedDate);
  const selectedSlot = (slots || []).find((s) => s.id === slotId);

  function goto(n) {
    setStep(n);
    requestAnimationFrame(() => box.current && box.current.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function confirm(e) {
    e.preventDefault();
    const er = {};
    if (!form.name.trim()) er.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = 'Enter a valid email address, like name@example.com.';
    if (wantsWhatsApp && form.phone.trim().length < 7) er.phone = 'Enter your phone number so we can reach you on WhatsApp.';
    setErrors(er);
    if (Object.keys(er).length) {
      const el = document.getElementById('b-' + Object.keys(er)[0]);
      el && el.focus();
      return;
    }

    setBusy(true);
    try {
      const created = await createBooking({
        sessionId,
        slotId,
        mode,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        notes: form.notes.trim() || null,
        contactMethod: method,
      });
      setConfirmed(created);
      goto(4);
    } catch (err) {
      setErrors({ form: err.message, ...(err.fieldErrors || {}) });
      if (err.status === 409) {
        // Slot was just taken; refresh slots so user can pick another
        loadData();
      }
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setSessionId(null); setSelectedDate(null); setSlotId(null); setMode('online');
    setMethod('email');
    setForm(EMPTY_FORM); setErrors({}); setConfirmed(null);
    loadData();
    goto(1);
  }

  const bad = (k) => (errors[k] ? ' is-bad' : '');
  const wantsWhatsApp = method === 'whatsapp' || method === 'both';

  return (
    <div ref={box} id="book" className="row">
      <div className="col-lg-8 mx-auto">
        <ol className="steps" aria-label="Booking progress">
          {STEPS.map((s, i) => (
            <li key={s} className={step === i + 1 ? 'current' : step > i + 1 ? 'done' : ''} aria-current={step === i + 1 ? 'step' : undefined}>
              <span className="dot">{step > i + 1 ? <Icon name="check" size={14} /> : i + 1}</span>{s}
            </li>
          ))}
        </ol>

        {loadError && <div className="notice mb-4" role="alert">{loadError}</div>}

        {step === 1 && (
          <div>
            <h2 className="h3 mb-3" style={{ fontSize: '2rem' }}>Choose a session</h2>
            {!sessions ? <p className="text-muted">Loading sessions…</p> : sessions.length === 0 ? (
              <p className="text-muted">No wellness sessions are currently open for booking.</p>
            ) : sessions.map((s) => (
              <button key={s.id} type="button" className="choice" aria-pressed={sessionId === s.id} onClick={() => setSessionId(s.id)}>
                <span><span className="choice-title">{s.name}</span><span className="choice-blurb">{s.blurb}</span></span>
                <span className="meta"><strong>{money(s.price)}</strong>{s.minutes} min</span>
              </button>
            ))}
            <div className="nav-actions"><span />
              <button className="btn btn-jos" disabled={!session} onClick={() => goto(2)}>Choose date and time</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="h3 mb-3" style={{ fontSize: '2rem' }}>Pick a date and time</h2>

            <span className="group-label" id="fmt-label">Format</span>
            <div className="mode-toggle" role="group" aria-labelledby="fmt-label">
              <button type="button" aria-pressed={mode === 'online'} onClick={() => setMode('online')}><Icon name="video" size={18} />Online</button>
              <button type="button" aria-pressed={mode === 'in-person'} onClick={() => setMode('in-person')}><Icon name="pin" size={18} />In person</button>
            </div>

            <span className="group-label" id="day-label">Available dates</span>
            {slotsByDay.length === 0 ? (
              <p className="field-hint">No upcoming time slots are open right now. Please check back soon.</p>
            ) : (
              <div className="chips" role="group" aria-labelledby="day-label">
                {slotsByDay.map((g) => (
                  <button key={g.key} type="button" className="chip" aria-pressed={selectedDate === g.key}
                    onClick={() => { setSelectedDate(g.key); setSlotId(null); }}>
                    {g.date.toLocaleDateString('en-GB', { weekday: 'short' })}
                    <small>{g.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small>
                  </button>
                ))}
              </div>
            )}

            <span className="group-label" id="time-label">Time</span>
            {dayGroup ? (
              <>
                <div className="chips" role="group" aria-labelledby="time-label">
                  {dayGroup.slots.map((sl) => (
                    <button key={sl.id} type="button" className="chip" disabled={!sl.available}
                      aria-pressed={slotId === sl.id} onClick={() => setSlotId(sl.id)}>
                      {fmtTime(sl.beginTime)}
                    </button>
                  ))}
                </div>
                <p className="field-hint">Crossed-out times are already booked.</p>
              </>
            ) : (
              <p className="field-hint">Choose a date to see available times.</p>
            )}

            <div className="nav-actions">
              <button className="btn btn-jos-outline" onClick={() => goto(1)}>Back</button>
              <button className="btn btn-jos" disabled={!selectedSlot} onClick={() => goto(3)}>Add your details</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={confirm} noValidate>
            <h2 className="h3 mb-3" style={{ fontSize: '2rem' }}>Your details</h2>
            {errors.form && <div className="notice mb-3" role="alert">{errors.form}</div>}
            <div className="row">
              <div className="col-md-6">
                <Field id="b-name" label="Full name" error={errors.name}>
                  <input id="b-name" className={'form-control' + bad('name')} value={form.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field id="b-email" label="Email address" error={errors.email}>
                  <input id="b-email" type="email" className={'form-control' + bad('email')} value={form.email} onChange={set('email')} autoComplete="email" aria-invalid={!!errors.email} />
                </Field>
              </div>
            </div>
            <Field id="b-phone" label={wantsWhatsApp ? 'Phone number' : 'Phone (optional)'}
              hint={wantsWhatsApp ? 'Your number is used to send the booking details to the owner on WhatsApp.' : 'Only used if we need to reach you about this session.'}
              error={errors.phone}>
              <input id="b-phone" type="tel" className={'form-control' + bad('phone')} value={form.phone} onChange={set('phone')} autoComplete="tel" aria-invalid={!!errors.phone} />
            </Field>
            <Field id="b-notes" label="Anything you would like us to know (optional)" hint="You can share as much or as little as you like.">
              <textarea id="b-notes" rows="4" className="form-control" value={form.notes} onChange={set('notes')} />
            </Field>

            <fieldset className="comm-field">
              <legend>How should we send your booking?</legend>
              <div className="comm-options" role="group" aria-label="Contact method">
                {CHANNELS.map((c) => (
                  <button key={c.id} type="button" aria-pressed={method === c.id}
                    className={'comm-btn' + (method === c.id ? ' on' : '')} onClick={() => setMethod(c.id)}>
                    {c.label}
                  </button>
                ))}
              </div>
              <p className="field-hint">
                {CHANNELS.find((c) => c.id === method).hint}
                {wantsWhatsApp ? ' A WhatsApp window opens with your booking ready to send.' : ''}
              </p>
            </fieldset>
            <div className="nav-actions">
              <button type="button" className="btn btn-jos-outline" onClick={() => goto(2)}>Back</button>
              <button type="submit" className="btn btn-jos" disabled={busy}>{busy ? 'Booking…' : 'Confirm booking'}</button>
            </div>
          </form>
        )}

        {step === 4 && confirmed && selectedSlot && session && (
          <div className="panel success-box" role="status">
            <span className="success-mark"><Icon name="check" size={28} /></span>
            <h2 className="mb-2">You’re booked, {confirmed.name.split(' ')[0]}.</h2>
            <p className="mb-1">{session.name} on <strong>{longDate(new Date(selectedSlot.beginTime))} at {fmtTime(selectedSlot.beginTime)}</strong> ({mode === 'online' ? 'online' : 'in person'}).</p>
            <p className="mb-2">Booking reference <strong>{confirmed.ref}</strong>.</p>
            <p className="mb-4">
              {confirmed.whatsappUrl
                ? 'Your booking is saved. Send the prepared message on WhatsApp so the owner receives it straight away.'
                : confirmed.emailStatus === 'sent'
                  ? 'Your booking has been emailed to the JOSYDES owner. We will confirm your appointment.'
                  : confirmed.emailStatus === 'failed'
                    ? 'Your booking is saved, but the email could not be sent. Please message us on WhatsApp.'
                    : 'Your booking is saved. Email notifications are not switched on yet, so please message us on WhatsApp.'}
            </p>
            {confirmed.whatsappUrl && (
              <a className="btn btn-jos mb-3" href={confirmed.whatsappUrl} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={18} />Send booking on WhatsApp
              </a>
            )}
            {!confirmed.whatsappUrl && confirmed.emailStatus !== 'sent' && (
              <a className="btn btn-jos-outline mb-3" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={18} />Message JOSYDES on WhatsApp
              </a>
            )}
            <div className="d-flex flex-wrap gap-3 justify-content-center">
              <button className="btn btn-jos" onClick={() => downloadIcs(session, selectedSlot, mode, confirmed.ref)}>Add to calendar</button>
              <button className="btn btn-jos-outline" onClick={reset}>Book another session</button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

export default function Wellness() {
  usePageTitle('Mental wellness sessions | JOSYDES');
  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <h1>A quiet hour, just for you.</h1>
              <p>
                Our wellness sessions are private, unhurried conversations that help you work through stress, change or
                overwhelm. We use simple tools like breathing, journaling and creative exercises, so you leave with something to practise.
              </p>
              <a className="btn btn-jos mt-4" href="#book">Book a session</a>
            </div>
            <div className="col-lg-5"><div className="story-img"><div className="photo-frame"><Photo src={images.wellnessPainting1} alt="Three women painting with watercolours at an outdoor table in a green garden, smiling and sharing ideas" focus="22% 50%" /></div></div></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 order-lg-2">
              <p className="eyebrow">What a session feels like</p>
              <h2 className="display-2 mb-3" style={{ fontSize: '2.6rem' }}>Creative, calm and at your pace.</h2>
              <div className="prose">
                <p>
                  Alongside conversation, we use gentle creative exercises such as painting, so you can express what is hard to put into words.
                  No experience is needed, and there is nothing to get right.
                </p>
              </div>
              <a className="text-link" href="#book">Book a session</a>
            </div>
            <div className="col-lg-6 order-lg-1">
              <div className="photo-wide"><Photo src={images.wellnessPainting2} alt="Three women painting together at an outdoor garden table, one guiding another with a brush" focus="50% 50%" /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <Booking />
          <div className="notice mt-5">
            JOSYDES sessions are supportive conversations, not emergency or clinical care. If you are in crisis or at risk of harming yourself or someone else, contact your local emergency number or a crisis line right away.
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <h2 className="display-2 mb-4" style={{ fontSize: '2.6rem' }}>Before you book</h2>
              <Accordion items={wellnessFaq} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
