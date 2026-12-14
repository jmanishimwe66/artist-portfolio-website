import { Link } from '../router.jsx';
import logo from '../assets/images/logo.png';
import { contact } from '../data/site.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-5">
          <div className="col-lg-5">
            <p className="footer-logo"><img src={logo} alt="Josydes" /></p>
            <p className="footer-tag">Fashion design, candle scents and mental wellness.</p>
          </div>
          <div className="col-6 col-lg-2">
            <h2 className="footer-h">Explore</h2>
            <Link to="/about">About</Link>
            <Link to="/shop">Shop</Link>
            <Link to="/wellness">Wellness</Link>
          </div>
          <div className="col-6 col-lg-2">
            <h2 className="footer-h">Help</h2>
            <Link to="/contact">Contact</Link>
            <a href={contact.emailHref}>Email us</a>
          </div>
          <div className="col-lg-3">
            <h2 className="footer-h">Talk to us</h2>
            <a href={contact.telHref}>{contact.phone}</a>
            <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href={contact.emailHref}>{contact.email}</a>
          </div>
        </div>
        <div className="copyright">© {new Date().getFullYear()} JOSYDES. All rights reserved.</div>
      </div>
    </footer>
  );
}
