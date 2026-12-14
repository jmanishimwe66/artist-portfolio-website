import { useState } from 'react';
import { usePageTitle } from '../router.jsx';
import Field from '../components/Field.jsx';
import Accordion from '../components/Accordion.jsx';
import Icon from '../components/Icon.jsx';
import { contact, contactFaq } from '../data/site.js';
import { createMessage } from '../api.js';

const TOPICS = ['Fashion and orders', 'Custom design', 'Candle scents', 'Wellness sessions', 'Something else'];
const EMPTY = { name: '', email: '', topic: '', message: '' };

function ContactForm() {
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email address, like name@example.com.';
    if (!f.topic) er.topic = 'Choose what your message is about.';
    if (f.message.trim().length < 10) er.message = 'Write at least 10 characters so we can help.';
    setErrors(er);
    if (Object.keys(er).length) {
      const first = document.getElementById(Object.keys(er)[0]);
      first && first.focus();
      return;
    }

    setBusy(true);
    try {
      await createMessage({
        name: f.name.trim(),
        email: f.email.trim(),
        topic: f.topic,
        message: f.message.trim(),
      });
      setSent(true);
    } catch (err) {
      setErrors({ form: err.message, ...(err.fieldErrors || {}) });
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="panel success-box" role="status">
        <span className="success-mark"><Icon name="check" size={28} /></span>
        <h2 className="mb-2">Thank you, {f.name.split(' ')[0]}.</h2>
        <p className="mb-4">We have your message and will reply to {f.email} within two working days.</p>
        <button className="btn btn-jos-outline" onClick={() => { setF(EMPTY); setSent(false); }}>Send another message</button>
      </div>
    );
  }

  const bad = (k) => (errors[k] ? ' is-bad' : '');
  return (
    <form className="panel" onSubmit={submit} noValidate>
      {errors.form && <div className="notice mb-3" role="alert">{errors.form}</div>}
      <div className="row">
        <div className="col-md-6">
          <Field id="name" label="Your name" error={errors.name}>
            <input id="name" className={'form-control' + bad('name')} value={f.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />
          </Field>
        </div>
        <div className="col-md-6">
          <Field id="email" label="Email address" error={errors.email}>
            <input id="email" type="email" className={'form-control' + bad('email')} value={f.email} onChange={set('email')} autoComplete="email" aria-invalid={!!errors.email} />
          </Field>
        </div>
      </div>
      <Field id="topic" label="What is your message about?" error={errors.topic}>
        <select id="topic" className={'form-select' + bad('topic')} value={f.topic} onChange={set('topic')} aria-invalid={!!errors.topic}>
          <option value="">Choose a topic</option>
          {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </Field>
      <Field id="message" label="Message" error={errors.message}>
        <textarea id="message" rows="6" className={'form-control' + bad('message')} value={f.message} onChange={set('message')} aria-invalid={!!errors.message} />
      </Field>
      <button type="submit" className="btn btn-jos" disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}

export default function Contact() {
  usePageTitle('Contact | JOSYDES');
  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <h1>Let’s talk.</h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-7"><ContactForm /></div>
            <div className="col-lg-5">
              <ul className="info-list">
                <li>
                  <Icon name="mail" />
                  <div>
                    <strong>Email</strong>
                    <span><a className="contact-link" href={contact.emailHref}>{contact.email}</a></span>
                  </div>
                </li>
                <li>
                  <Icon name="phone" />
                  <div>
                    <strong>Phone</strong>
                    <span><a className="contact-link" href={contact.telHref}>{contact.phone}</a></span>
                  </div>
                </li>
                <li>
                  <Icon name="whatsapp" />
                  <div>
                    <strong>WhatsApp</strong>
                    <span>
                      <a className="contact-link" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
                        Chat on WhatsApp
                      </a>
                    </span>
                  </div>
                </li>
                <li><Icon name="clock" /><div><strong>Hours</strong><span>{contact.hours}</span></div></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-cream" id="faq">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <h2 className="display-2 mb-4" style={{ fontSize: '2.6rem' }}>Common questions</h2>
              <Accordion items={contactFaq} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
