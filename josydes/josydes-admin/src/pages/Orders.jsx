import { useCallback, useEffect, useState } from 'react';
import * as api from '../api/index.js';
import { Confirm, Empty, Icon, LoadError, Modal, PageHead, Status, fmtDate, fmtMoney, useToast } from '../components/ui.jsx';

const STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
const PAYMENTS = ['unpaid', 'paid', 'refunded'];
const FILTERS = [{ id: 'all', label: 'All orders' }, ...STATUSES.map((s) => ({ id: s, label: s[0].toUpperCase() + s.slice(1) }))];

const CHANNEL_LABELS = { email: 'Email', whatsapp: 'WhatsApp', both: 'Email and WhatsApp' };
const channelLabel = (value) => CHANNEL_LABELS[value] || 'Email';

function itemsLine(o) {
  const items = o.items || [];
  if (!items.length) return '—';
  return items.map((i) => `${i.qty || 1}× ${i.name}`).join(', ');
}

function OrderDetail({ order, currency, onSaved, onClose }) {
  const toast = useToast();
  const [status, setStatus] = useState(order.status || 'pending');
  const [payment, setPayment] = useState(order.payment || 'unpaid');
  const [note, setNote] = useState(order.note || '');
  const [busy, setBusy] = useState(false);
  const c = order.customer || {};
  const items = order.items || [];

  async function save() {
    setBusy(true);
    try {
      await api.updateOrder(order.id, { status, payment, note: note.trim() });
      toast('Order ' + order.ref + ' updated.');
      onSaved();
    } catch (e) { toast(e.message, 'bad'); setBusy(false); }
  }

  return (
    <Modal wide title={'Order ' + order.ref} onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Close</button>
        <button className="btn btn-dark" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save order'}</button>
      </>}>
      <div className="detail-grid">
        <div>
          <h3 className="detail-title">Customer</h3>
          <p className="mb-0"><strong>{c.name || '—'}</strong></p>
          {c.email && <p className="mb-0"><a className="text-link" href={'mailto:' + c.email}>{c.email}</a></p>}
          {c.phone && <p className="mb-0">{c.phone}</p>}
          {c.address && <p className="mb-0 muted small">{c.address}</p>}
          <div className="btn-row mt-3">
            {c.email && (
              <a className="btn btn-outline btn-sm" href={'mailto:' + c.email + '?subject=' + encodeURIComponent('Your JOSYDES order ' + order.ref)}>
                <Icon name="mail" size={15} />Email customer
              </a>
            )}
            {c.phone && api.whatsAppLink(c.phone, 'Hello ' + (c.name || '') + ', thank you for your JOSYDES order ' + order.ref + '.') && (
              <a className="btn btn-wa btn-sm" href={api.whatsAppLink(c.phone, 'Hello ' + (c.name || '') + ', thank you for your JOSYDES order ' + order.ref + '.')} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={15} />WhatsApp customer
              </a>
            )}
          </div>
        </div>
        <div>
          <h3 className="detail-title">Order</h3>
          <p className="mb-0">Placed {fmtDate(order.createdAt)}</p>
          <p className="mb-0">{items.length} item{items.length === 1 ? '' : 's'}</p>
          <p className="mb-0">Total <strong>{fmtMoney(order.total, currency)}</strong></p>
        </div>
      </div>

      <h3 className="detail-title mt-4">Customer communication</h3>
      <p className="mb-1">Preferred channel: <strong>{channelLabel(order.contactMethod)}</strong></p>
      <div className="channel-row">
        <span className="channel-note">Email notification</span><Status value={order.emailStatus} />
        <span className="channel-note">WhatsApp message</span><Status value={order.whatsappStatus} />
      </div>
      <p className="channel-note mb-0">
        {order.whatsappStatus === 'ready'
          ? 'The customer opened WhatsApp with the order details. It counts as sent when they press send.'
          : order.emailStatus === 'skipped'
            ? 'Email is not switched on for this order, so contact the customer directly.'
            : 'The status shows what the website managed to send when the order arrived.'}
      </p>

      <h3 className="detail-title mt-4">Items</h3>
      {items.length === 0 ? <p className="muted">No item details were sent by the backend.</p> : (
        <ul className="item-list">
          {items.map((i, n) => (
            <li key={n}>
              <div className="grow"><strong>{i.name}</strong><span className="muted small">{[i.size && 'Size ' + i.size, i.sku].filter(Boolean).join(' · ')}</span></div>
              <span className="muted">{i.qty || 1} × {fmtMoney(i.price, currency)}</span>
              <strong className="nowrap">{fmtMoney((i.qty || 1) * Number(i.price || 0), currency)}</strong>
            </li>
          ))}
        </ul>
      )}

      <div className="totals">
        <div><span>Subtotal</span><strong>{fmtMoney(order.subtotal != null ? order.subtotal : order.total, currency)}</strong></div>
        <div><span>Delivery</span><strong>{fmtMoney(order.shipping || 0, currency)}</strong></div>
        <div className="grand"><span>Total</span><strong>{fmtMoney(order.total, currency)}</strong></div>
      </div>

      <div className="grid-2 mt-4">
        <div className="field">
          <label htmlFor="o-status">Order status</label>
          <select id="o-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="o-pay">Payment</label>
          <select id="o-pay" value={payment} onChange={(e) => setPayment(e.target.value)}>
            {PAYMENTS.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
      </div>
      <div className="field mb-0">
        <label htmlFor="o-note">Internal note</label>
        <textarea id="o-note" rows="2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only staff can see this." />
      </div>
    </Modal>
  );
}

export default function Orders() {
  const toast = useToast();
  const [status, setStatus] = useState('all');
  const [payment, setPayment] = useState('all');
  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState(null);
  const [currency, setCurrency] = useState('FRw');
  const [error, setError] = useState('');
  const [open, setOpen] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () => api.listOrders({ search, status, payment }).then(setOrders).catch((e) => { setError(e.message); setOrders([]); }),
    [search, status, payment]
  );
  useEffect(() => { api.getSettings().then((s) => setCurrency(s.currency || 'FRw')).catch(() => {}); }, []);
  useEffect(() => {
    const t = setTimeout(load, search ? 200 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  async function remove() {
    setBusy(true);
    try { await api.deleteOrder(del.id); toast('Order deleted.'); setDel(null); load(); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  }

  const pending = (orders || []).filter((o) => o.status === 'pending').length;

  return (
    <>
      <PageHead title="Orders" sub="Every order placed on the website. Update the status as you pack and ship.">
        <a className="btn btn-outline" href="#/products"><Icon name="tag" size={16} />Products</a>
      </PageHead>

      <div className="tabs" role="tablist" aria-label="Filter orders by status">
        {FILTERS.map((f) => (
          <button key={f.id} role="tab" aria-selected={status === f.id} className={'tab' + (status === f.id ? ' on' : '')} onClick={() => setStatus(f.id)}>
            {f.label}
            {f.id === 'pending' && pending > 0 && <span className="tab-badge">{pending}</span>}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={17} />
          <input type="search" placeholder="Search by reference, customer name or email" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search orders" />
        </div>
        <select value={payment} onChange={(e) => setPayment(e.target.value)} aria-label="Filter by payment">
          <option value="all">All payments</option>
          {PAYMENTS.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
        </select>
      </div>

      {error && <LoadError message={error} />}

      {!orders ? <p className="muted">Loading…</p> : orders.length === 0 ? (
        <Empty icon="cart" title={search || status !== 'all' || payment !== 'all' ? 'No orders match this filter' : 'No orders yet'}>
          {search || status !== 'all' || payment !== 'all'
            ? 'Try another status or clear the search.'
            : 'Orders are created by the website, never by hand here, so this list stays empty until the backend is connected and a customer places a real order. Nothing is filled in or invented.'}
        </Empty>
      ) : (
        <div className="card table-card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Channel</th><th>Date</th><th className="right">Actions</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.ref}</strong></td>
                    <td>
                      <strong className="cell-title">{(o.customer && o.customer.name) || '—'}</strong>
                      <span className="muted small block">{(o.customer && o.customer.email) || ''}</span>
                    </td>
                    <td className="items-cell" title={itemsLine(o)}>{itemsLine(o)}</td>
                    <td className="nowrap">{fmtMoney(o.total, currency)}</td>
                    <td><Status value={o.payment} /></td>
                    <td><Status value={o.status} /></td>
                    <td className="nowrap"><span className="tag">{channelLabel(o.contactMethod)}</span></td>
                    <td className="nowrap muted">{fmtDate(o.createdAt)}</td>
                    <td className="right nowrap">
                      <button className="icon-btn" onClick={() => setOpen(o)} aria-label={'View order ' + o.ref} title="View and update"><Icon name="eye" /></button>
                      <button className="icon-btn danger" onClick={() => setDel(o)} aria-label={'Delete order ' + o.ref} title="Delete"><Icon name="trash" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {open && <OrderDetail order={open} currency={currency} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); load(); }} />}
      {del && <Confirm title="Delete order" busy={busy} message={`Delete order ${del.ref}? This cannot be undone.`} onConfirm={remove} onClose={() => setDel(null)} />}
    </>
  );
}
