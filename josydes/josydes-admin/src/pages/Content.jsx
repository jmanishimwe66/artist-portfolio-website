import { useEffect, useState } from 'react';
import * as api from '../api/index.js';
import { Field, Icon, LoadError, PageHead, useToast } from '../components/ui.jsx';

/* Edit the words and store details shown on the public website.
   Pages themselves cannot be added here – this only changes what already exists. */
export default function Content() {
  const toast = useToast();
  const [content, setContent] = useState(null);
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api.getContent(), api.getSettings()])
      .then(([c, s]) => { setContent(c); setSettings(s); })
      .catch((e) => setError(e.message));
  }, []);

  const setC = (group, key) => (e) => setContent({ ...content, [group]: { ...content[group], [key]: e.target.value } });
  const setS = (key) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    setSettings({ ...settings, [key]: v });
  };

  async function save() {
    setBusy(true);
    try {
      await Promise.all([api.updateContent(content), api.updateSettings(settings)]);
      toast('Website content saved.');
    } catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  }

  if (error) return <><PageHead title="Website content" /><LoadError message={error} /></>;
  if (!content || !settings) return <p className="muted">Loading…</p>;

  return (
    <>
      <PageHead title="Website content" sub="Change the words, contact details and store settings shown on the website.">
        <button className="btn btn-dark" onClick={save} disabled={busy}><Icon name="check" size={16} />{busy ? 'Saving…' : 'Save all changes'}</button>
      </PageHead>

      <p className="notice-line">
        This changes text, prices and settings that already exist on the website. It does not add new pages.
        Pictures are managed on the <a className="text-link" href="#/pictures">Pictures</a> page and shop items on the
        <a className="text-link" href="#/products"> Products</a> page.
      </p>

      <div className="content-grid">
        <section className="card pad-card">
          <h2>Home page</h2>
          <div className="grid-2">
            <Field id="c-h1" label="Big heading, first line">
              <input id="c-h1" value={content.home.title} onChange={setC('home', 'title')} />
            </Field>
            <Field id="c-h2" label="Big heading, second line">
              <input id="c-h2" value={content.home.titleLine2} onChange={setC('home', 'titleLine2')} />
            </Field>
          </div>
          <Field id="c-sub" label="Intro paragraph">
            <textarea id="c-sub" rows="3" value={content.home.sub} onChange={setC('home', 'sub')} />
          </Field>
          <Field id="c-fashion" label="Fashion card text">
            <textarea id="c-fashion" rows="2" value={content.home.fashion} onChange={setC('home', 'fashion')} />
          </Field>
          <Field id="c-candles" label="Candle card text">
            <textarea id="c-candles" rows="2" value={content.home.candles} onChange={setC('home', 'candles')} />
          </Field>
          <Field id="c-wellness" label="Wellness card text">
            <textarea id="c-wellness" rows="2" value={content.home.wellness} onChange={setC('home', 'wellness')} />
          </Field>
        </section>

        <section className="card pad-card">
          <h2>Shop page</h2>
          <Field id="c-shop-title" label="Heading">
            <input id="c-shop-title" value={content.shop.title} onChange={setC('shop', 'title')} />
          </Field>
          <Field id="c-shop-notice" label="Notice at the bottom">
            <textarea id="c-shop-notice" rows="3" value={content.shop.notice} onChange={setC('shop', 'notice')} />
          </Field>

          <h2 className="mt-4">Wellness page</h2>
          <Field id="c-w-title" label="Heading">
            <input id="c-w-title" value={content.wellness.title} onChange={setC('wellness', 'title')} />
          </Field>
          <Field id="c-w-intro" label="Intro paragraph">
            <textarea id="c-w-intro" rows="4" value={content.wellness.intro} onChange={setC('wellness', 'intro')} />
          </Field>
        </section>

        <section className="card pad-card">
          <h2>About page</h2>
          <Field id="c-a-title" label="Page heading">
            <input id="c-a-title" value={content.about.title} onChange={setC('about', 'title')} />
          </Field>
          <Field id="c-a-head" label="Story heading">
            <input id="c-a-head" value={content.about.heading} onChange={setC('about', 'heading')} />
          </Field>
          <Field id="c-a-p1" label="First paragraph">
            <textarea id="c-a-p1" rows="4" value={content.about.p1} onChange={setC('about', 'p1')} />
          </Field>
          <Field id="c-a-p2" label="Second paragraph">
            <textarea id="c-a-p2" rows="4" value={content.about.p2} onChange={setC('about', 'p2')} />
          </Field>
        </section>

        <section className="card pad-card">
          <h2>Contact details</h2>
          <Field id="c-c-title" label="Page heading">
            <input id="c-c-title" value={content.contact.title} onChange={setC('contact', 'title')} />
          </Field>
          <div className="grid-2">
            <Field id="c-email" label="Email address">
              <input id="c-email" type="email" value={content.contact.email} onChange={setC('contact', 'email')} />
            </Field>
            <Field id="c-phone" label="Phone and WhatsApp">
              <input id="c-phone" type="tel" value={content.contact.phone} onChange={setC('contact', 'phone')} />
            </Field>
          </div>
          <Field id="c-hours" label="Opening hours">
            <input id="c-hours" value={content.contact.hours} onChange={setC('contact', 'hours')} />
          </Field>
        </section>

        <section className="card pad-card">
          <h2>Store settings</h2>
          <div className="grid-2">
            <Field id="s-currency" label="Currency symbol">
              <input id="s-currency" value={settings.currency} onChange={setS('currency')} maxLength="4" />
            </Field>
            <Field id="s-ship" label="Delivery fee">
              <input id="s-ship" type="number" min="0" step="0.01" value={settings.shippingFee} onChange={setS('shippingFee')} />
            </Field>
            <Field id="s-free" label="Free delivery over (0 = never)" hint="Leave 0 to always charge the delivery fee.">
              <input id="s-free" type="number" min="0" step="0.01" value={settings.freeShippingOver} onChange={setS('freeShippingOver')} />
            </Field>
            <Field id="s-low" label="Low stock warning at">
              <input id="s-low" type="number" min="0" value={settings.lowStockAt} onChange={setS('lowStockAt')} />
            </Field>
          </div>
          <Field id="s-notify" label="Send new order alerts to" hint="The backend emails this address when an order or booking comes in.">
            <input id="s-notify" type="email" value={settings.notifyEmail} onChange={setS('notifyEmail')} />
          </Field>
          <Field id="s-pay" label="Payment note for customers">
            <textarea id="s-pay" rows="2" value={settings.paymentNote} onChange={setS('paymentNote')} />
          </Field>
          <label className="check">
            <input type="checkbox" checked={!!settings.ordersOpen} onChange={setS('ordersOpen')} />
            <span>Shop is open for orders</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={!!settings.bookingsOpen} onChange={setS('bookingsOpen')} />
            <span>Wellness sessions can be booked</span>
          </label>
        </section>
      </div>

      <div className="save-row">
        <button className="btn btn-dark" onClick={save} disabled={busy}><Icon name="check" size={16} />{busy ? 'Saving…' : 'Save all changes'}</button>
      </div>
    </>
  );
}
