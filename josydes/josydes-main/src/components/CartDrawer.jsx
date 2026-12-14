import { useEffect, useRef, useState } from 'react';
import { useCart } from './CartContext.jsx';
import { Link } from '../router.jsx';
import Icon from './Icon.jsx';
import Photo from './Photo.jsx';
import { money, priceRwf } from '../utils.js';
import { contact } from '../data/site.js';
import { createOrder, getCustomerUser } from '../api.js';

const CHANNELS = [
  { id: 'email', label: 'Email', hint: 'We email the owner your order.' },
  { id: 'whatsapp', label: 'WhatsApp', hint: 'You send the order in WhatsApp.' },
  { id: 'both', label: 'Both', hint: 'Email the owner and send on WhatsApp.' },
];

export default function CartDrawer() {
  const cart = useCart();
  const closeRef = useRef(null);
  const [ordering, setOrdering] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });
  const [method, setMethod] = useState('email');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(null);
  const close = () => cart.setOpen(false);
  const wantsWhatsApp = method === 'whatsapp' || method === 'both';

  useEffect(() => {
    document.body.classList.toggle('no-scroll', cart.open);
    if (cart.open) {
      setOrdering(false);
      setError('');
      setPlaced(null);
      setMethod('email');
      const user = getCustomerUser();
      if (user) setForm((prev) => ({ ...prev, name: prev.name || user.name || '', email: prev.email || user.email || '' }));
      closeRef.current && closeRef.current.focus();
    }
    const onKey = (e) => { if (e.key === 'Escape') cart.setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [cart.open]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submitOrder(e) {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      setError('Enter your name and a valid email address.');
      return;
    }
    if (wantsWhatsApp && form.phone.trim().length < 7) {
      setError('Enter your phone number so we can reach you on WhatsApp.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const order = await createOrder({
        customer: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          address: form.address.trim() || null,
        },
        items: cart.items.map((i) => ({
          productId: String(i.id),
          name: i.product.name,
          price: Math.round(priceRwf(i.product.price)),
          qty: i.qty,
          size: i.size || null,
          image: i.product.image || null,
          category: i.product.category || null,
        })),
        shipping: 0,
        currency: 'RWF',
        contactMethod: method,
      });
      setPlaced(order);
      cart.clear();
      setOrdering(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className={'cart-backdrop' + (cart.open ? ' open' : '')} onClick={close} />
      <aside className={'cart-drawer' + (cart.open ? ' open' : '')} role="dialog" aria-modal="true"
        aria-label="Shopping bag" aria-hidden={!cart.open}>
        <div className="cart-head">
          <h2>Your bag</h2>
          <button ref={closeRef} className="icon-btn" onClick={close} aria-label="Close bag" tabIndex={cart.open ? 0 : -1}>
            <Icon name="close" />
          </button>
        </div>

        {placed ? (
          <div className="cart-empty" role="status">
            <span className="success-mark mb-3"><Icon name="check" size={28} /></span>
            <p className="mb-1"><strong>Order {placed.ref} received.</strong></p>
            <p className="mb-3">Total: {money(placed.total)}.</p>

            {placed.whatsappUrl ? (
              <>
                <a className="btn btn-jos w-100 mb-2" href={placed.whatsappUrl} target="_blank" rel="noopener noreferrer"
                  onClick={() => close}>
                  <Icon name="whatsapp" size={18} />Send order on WhatsApp
                </a>
                <p className="cart-note mb-3">
                  WhatsApp opens with your order written out. Press send in WhatsApp to deliver it.
                </p>
              </>
            ) : (
              <p className="mb-3">
                {placed.emailStatus === 'failed'
                  ? 'Your order is saved, but the email could not be sent. Please message us on WhatsApp.'
                  : placed.emailStatus === 'sent'
                    ? 'Your order has been emailed to JOSYDES.'
                    : 'Your order is saved. Email notifications are not switched on yet, so please message us on WhatsApp.'}
              </p>
            )}

            {!placed.whatsappUrl && (
              <a className="btn btn-jos-outline w-100 mb-3" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={18} />Message JOSYDES on WhatsApp
              </a>
            )}

            <p className="cart-note mb-3">You can also call {contact.phone}.</p>
            <Link className="btn btn-jos w-100" to="/shop" onClick={close}>Continue shopping</Link>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="cart-empty">
            <p>Your bag is empty.</p>
            <Link className="btn btn-jos" to="/shop" onClick={close}>Browse the shop</Link>
          </div>
        ) : (
          <>
            <ul className="cart-list">
              {cart.items.map((i) => (
                <li key={i.key} className="cart-item">
                  <div className="cart-thumb"><Photo {...i.product.art} /></div>
                  <div className="cart-info">
                    <h3>{i.product.name}</h3>
                    {i.size && <p>Size {i.size}</p>}
                    <div className="qty" role="group" aria-label={'Quantity for ' + i.product.name}>
                      <button onClick={() => cart.change(i.key, -1)} aria-label="Decrease quantity">−</button>
                      <span aria-live="polite">{i.qty}</span>
                      <button onClick={() => cart.change(i.key, 1)} aria-label="Increase quantity">+</button>
                    </div>
                  </div>
                  <div className="cart-side">
                    <strong>{money(priceRwf(i.product.price) * i.qty)}</strong>
                    <button className="link-btn" onClick={() => cart.remove(i.key)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="cart-foot">
              <div className="cart-total"><span>Subtotal</span><strong>{money(cart.total)}</strong></div>
              {!ordering ? (
                <button className="btn btn-jos w-100" onClick={() => setOrdering(true)}>Place order</button>
              ) : (
                <form onSubmit={submitOrder} className="mt-3" noValidate>
                  {error && <p className="cart-note text-danger mb-2" role="alert">{error}</p>}
                  <input className="form-control mb-2" placeholder="Full name" value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  <input className="form-control mb-2" type="email" placeholder="Email address" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                  <input className="form-control mb-2" type="tel" placeholder={wantsWhatsApp ? 'Phone number (for WhatsApp)' : 'Phone (optional)'}
                    value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required={wantsWhatsApp} />
                  <input className="form-control mb-3" placeholder="Delivery address (optional)" value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })} />

                  <fieldset className="comm-field">
                    <legend>How should we send your order?</legend>
                    <div className="comm-options" role="group" aria-label="Contact method">
                      {CHANNELS.map((c) => (
                        <button key={c.id} type="button" aria-pressed={method === c.id}
                          className={'comm-btn' + (method === c.id ? ' on' : '')}
                          onClick={() => setMethod(c.id)}>
                          {c.label}
                        </button>
                      ))}
                    </div>
                    <p className="field-hint">
                      {CHANNELS.find((c) => c.id === method).hint}
                      {wantsWhatsApp ? ' A WhatsApp window opens with your order ready to send.' : ''}
                    </p>
                  </fieldset>

                  <p className="cart-note mb-2">
                    Questions? Call <a className="contact-link" href={contact.telHref}>{contact.phone}</a> or{' '}
                    <a className="contact-link" href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.
                  </p>
                  <button type="submit" className="btn btn-jos w-100" disabled={busy}>
                    {busy ? 'Sending order…' : 'Confirm order'}
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
