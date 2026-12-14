import { useState } from 'react';
import { Link, usePageTitle } from '../router.jsx';
import Field from '../components/Field.jsx';
import Icon from '../components/Icon.jsx';
import { getCustomerUser, loginCustomer, logoutCustomer } from '../api.js';

export default function Login() {
  usePageTitle('Log in | JOSYDES');
  const [f, setF] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState(getCustomerUser);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const bad = (k) => (errors[k] ? ' is-bad' : '');

  async function submit(e) {
    e.preventDefault();
    const er = {};
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email address, like name@example.com.';
    if (!f.password) er.password = 'Enter your password.';
    setErrors(er);
    if (Object.keys(er).length) {
      const first = document.getElementById('login-' + Object.keys(er)[0]);
      first && first.focus();
      return;
    }

    setBusy(true);
    try {
      const res = await loginCustomer({ email: f.email.trim(), password: f.password });
      setUser(res.user || { email: f.email.trim() });
    } catch (err) {
      setErrors({ form: err.message, ...(err.fieldErrors || {}) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-section">
      <div className="container">
        <div className="auth-card">
          {user ? (
            <div className="success-box" role="status">
              <span className="success-mark"><Icon name="check" size={28} /></span>
              <h1>Welcome back{user.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1>
              <p className="auth-sub">You are logged in as {user.email}.</p>
              <div className="d-flex flex-wrap gap-2 justify-content-center">
                <Link className="btn btn-jos" to="/shop">Continue shopping</Link>
                <button className="btn btn-jos-outline" onClick={() => { logoutCustomer(); setUser(null); }}>Log out</button>
              </div>
            </div>
          ) : (
            <>
              <h1>Log in</h1>
              <p className="auth-sub">Welcome back. Enter your details to continue.</p>
              {errors.form && <div className="notice mb-3" role="alert">{errors.form}</div>}
              <form onSubmit={submit} noValidate>
                <Field id="login-email" label="Email address" error={errors.email}>
                  <input id="login-email" type="email" className={'form-control' + bad('email')} value={f.email}
                    onChange={set('email')} autoComplete="email" aria-invalid={!!errors.email} />
                </Field>
                <Field id="login-password" label="Password" error={errors.password}>
                  <input id="login-password" type="password" className={'form-control' + bad('password')} value={f.password}
                    onChange={set('password')} autoComplete="current-password" aria-invalid={!!errors.password} />
                </Field>
                <button type="submit" className="btn btn-jos" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
              </form>
              <p className="auth-foot">Don’t have an account? <Link to="/register">Register</Link></p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
