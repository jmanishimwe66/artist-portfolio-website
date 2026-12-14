import { useState } from 'react';
import * as api from '../api/index.js';
import { Field } from '../components/ui.jsx';
import logo from '../assets/logo.png';

export default function Login({ onLogin }) {
  const [f, setF] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      onLogin(await api.login(f.email.trim(), f.password));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit} noValidate>
        <img src={logo} alt="Josydes" className="login-logo" />
        <h1>Admin sign in</h1>
        <p className="sub">Manage user accounts and website pictures.</p>
        {error && <div className="alert" role="alert">{error}</div>}
        <Field id="email" label="Email address">
          <input id="email" type="email" value={f.email} onChange={set('email')} autoComplete="username" />
        </Field>
        <Field id="password" label="Password">
          <input id="password" type="password" value={f.password} onChange={set('password')} autoComplete="current-password" />
        </Field>
        <button className="btn btn-dark btn-block" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="foot-note">Restricted area. Authorised staff only.</p>
      </form>
    </div>
  );
}
