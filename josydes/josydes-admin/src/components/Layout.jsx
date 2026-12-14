import { useEffect, useState } from 'react';
import { Avatar, Icon } from './ui.jsx';
import logo from '../assets/logo.png';

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'home' },
  { to: '/orders', label: 'Orders', icon: 'cart' },
  { to: '/bookings', label: 'Bookings', icon: 'calendar' },
  { to: '/users', label: 'User accounts', icon: 'users' },
  { to: '/products', label: 'Products', icon: 'tag' },
  { to: '/messages', label: 'Messages', icon: 'chat' },
  { to: '/settings', label: 'Account settings', icon: 'user' },
];

export default function Layout({ route, admin, onLogout, children }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);

  return (
    <div className="shell">
      <aside className={'sidebar' + (open ? ' open' : '')} aria-label="Admin menu">
        <a className="brand" href="#/"><img src={logo} alt="Josydes" /><span>Admin</span></a>
        <nav>
          {NAV.map((n) => (
            <a key={n.to} href={'#' + n.to} className={'side-link' + (route === n.to ? ' active' : '')} aria-current={route === n.to ? 'page' : undefined}>
              <Icon name={n.icon} />{n.label}
            </a>
          ))}
        </nav>
        <div className="side-foot">
          <a className="who" href="#/settings" title="Edit your account settings">
            <Avatar user={admin} size={36} />
            <span className="who-text"><strong>{admin.name}</strong><span>{admin.email}</span></span>
          </a>
          <button className="btn btn-outline btn-block" onClick={onLogout}><Icon name="logout" size={16} />Log out</button>
        </div>
      </aside>
      {open && <div className="side-backdrop" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" size={22} /></button>
          <img className="top-logo" src={logo} alt="Josydes" />
          <span className="top-title">Admin panel</span>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
