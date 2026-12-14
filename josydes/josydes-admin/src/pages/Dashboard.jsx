import { useEffect, useState } from 'react';
import * as api from '../api/index.js';
import { Avatar, Empty, Icon, LoadError, PageHead, Status, fmtDate, fmtMoney } from '../components/ui.jsx';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getStats().then(setS).catch((e) => setError(e.message));
  }, []);

  if (error) return <><PageHead title="Dashboard" /><LoadError message={error} /></>;
  if (!s) return <p className="muted">Loadingâ€¦</p>;

  const stats = [
    { label: 'Pending orders', value: s.pendingOrders, icon: 'cart', to: '/orders', note: s.orders + ' orders in total' },
    { label: 'Orders today', value: s.ordersToday, icon: 'calendar', to: '/orders' },
    { label: 'Money from orders', value: fmtMoney(s.revenue, s.currency), icon: 'coin', to: '/orders', note: 'Cancelled and refunded orders excluded' },
    { label: 'Bookings to handle', value: s.pendingBookings, icon: 'calendar', to: '/bookings', note: s.bookings + ' bookings in total' },
    { label: 'New messages', value: s.newMessages, icon: 'chat', to: '/messages' },
    { label: 'Accounts', value: s.users, icon: 'users', to: '/users', note: s.active + ' active Â· ' + s.suspended + ' suspended' },
    { label: 'Total products', value: s.products, icon: 'package', to: '/products' },
    { label: 'Products in stock', value: s.productsInStock, icon: 'package-check', to: '/products' },
    { label: 'Units in stock', value: s.unitsInStock, icon: 'boxes', to: '/products' },
    { label: 'Low stock (1–3)', value: s.lowStock, icon: 'alert-triangle', to: '/products' },
    { label: 'Out of stock', value: s.outOfStock, icon: 'package-x', to: '/products' },
  ];

  return (
    <>
      <PageHead title="Dashboard" sub="Everything the website sends you, in one place." />

      <div className="stat-grid auto">
        {stats.map((x) => (
          <a className="stat" key={x.label} href={'#' + x.to}>
            <span className="stat-icon"><Icon name={x.icon} size={20} /></span>
            <div>
              <strong>{x.value}</strong>
              <span>{x.label}</span>
              {x.note && <small className="stat-note">{x.note}</small>}
            </div>
          </a>
        ))}
      </div>

      <section className="card mb-4">
        <div className="card-head">
          <h2>Newest orders</h2>
          <a className="text-link" href="#/orders">All orders</a>
        </div>
        {s.recentOrders.length === 0 ? (
          <div className="card-empty">
            <p>No orders yet. Orders placed on the website appear here automatically.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {s.recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.ref}</strong></td>
                    <td>{(o.customer && o.customer.name) || 'â€”'}</td>
                    <td className="nowrap">{fmtMoney(o.total, s.currency)}</td>
                    <td><Status value={o.payment} /></td>
                    <td><Status value={o.status} /></td>
                    <td className="nowrap muted">{fmtDate(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="two-col">
        <section className="card">
          <div className="card-head"><h2>Upcoming bookings</h2><a className="text-link" href="#/bookings">All bookings</a></div>
          {s.upcomingBookings.length === 0 ? (
            <div className="card-empty"><p>No session bookings yet. Bookings made on the wellness page will show up here.</p></div>
          ) : (
            <ul className="plain-list">
              {s.upcomingBookings.map((b) => (
                <li key={b.id}>
                  <span className="date-chip"><strong>{String(b.date || '').slice(8, 10)}</strong>{fmtDate(b.date).split(' ')[1] || ''}</span>
                  <div className="grow"><strong>{b.name}</strong><span className="muted">{b.session} Â· {b.time}</span></div>
                  <Status value={b.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head"><h2>Newest accounts</h2><a className="text-link" href="#/users">Manage</a></div>
          {s.recentUsers.length === 0 ? (
            <div className="card-empty"><p>No accounts yet. People who register on the website will appear here once the backend is connected.</p></div>
          ) : (
            <ul className="plain-list">
              {s.recentUsers.map((u) => (
                <li key={u.id}>
                  <Avatar user={u} size={38} />
                  <div className="grow"><strong>{u.name}</strong><span className="muted">{u.email}</span></div>
                  <span className="muted small">{fmtDate(u.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
