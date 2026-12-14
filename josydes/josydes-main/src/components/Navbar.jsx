import { useEffect, useState } from 'react';
import { Link, useRouter } from '../router.jsx';
import { useCart } from './CartContext.jsx';
import Icon from './Icon.jsx';
import logo from '../assets/images/logo.png';
import { nav } from '../data/site.js';

export default function Navbar() {
  const cart = useCart();
  const { path } = useRouter();
  const [menu, setMenu] = useState(false);

  useEffect(() => { setMenu(false); }, [path]);

  return (
    <header className="site-header">
      <nav className="navbar navbar-expand-lg" aria-label="Main">
        <div className="container">
          <Link className="navbar-brand logo" to="/" aria-label="Josydes home"><img src={logo} alt="Josydes" /></Link>

          <div className="d-flex align-items-center gap-2 order-lg-3">
            <Link className="bag-btn" to="/login" aria-label="Log in">
              <Icon name="user" size={22} />
            </Link>
            <button className="bag-btn" onClick={() => cart.setOpen(true)} aria-label={`Open bag, ${cart.count} ${cart.count === 1 ? 'item' : 'items'}`}>
              <Icon name="bag" size={22} />
              {cart.count > 0 && <span className="bag-count">{cart.count}</span>}
            </button>
            <Link className="btn btn-jos d-none d-lg-inline-block" to="/wellness#book">Book a session</Link>
            <button className="navbar-toggler" type="button" onClick={() => setMenu(!menu)}
              aria-expanded={menu} aria-controls="mainNav" aria-label="Toggle navigation">
              <span className="navbar-toggler-icon" />
            </button>
          </div>

          <div className={'collapse navbar-collapse order-lg-2' + (menu ? ' show' : '')} id="mainNav">
            <ul className="navbar-nav mx-lg-auto">
              {nav.map((n) => (
                <li className="nav-item" key={n.to}>
                  <Link className={'nav-link' + (n.to === path ? ' active' : '')} to={n.to}
                    aria-current={n.to === path ? 'page' : undefined}>{n.label}</Link>
                </li>
              ))}
              <li className="nav-item d-lg-none mt-2">
                <Link className="btn btn-jos" to="/wellness#book">Book a session</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
