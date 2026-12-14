import { useState } from 'react';
import { Link, usePageTitle } from '../router.jsx';
import Field from '../components/Field.jsx';
import Icon from '../components/Icon.jsx';
import { registerCustomer } from '../api.js';

const EMPTY = { name: '', email: '', password: '', confirm: '' };

export default function Register() {
  usePageTitle('Register | JOSYDES');
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const bad = (k) => (errors[k] ? ' is-bad' : '');

  async function submit(e) {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email address, like name@example.com.';
    if (f.password.length < 8) er.password = 'Use at least 8 characters.';
    if (f.confirm !== f.password) er.confirm = 'The passwords do not match.';
    setErrors(er);
    if (Object.keys(er).length) {
      const first = document.getElementById('reg-' + Object.keys(er)[0]);
      first && first.focus();
      return;
    }

    setBusy(true);
    try {
      await registerCustomer({
        name: f.name.trim(),
        email: f.email.trim(),
        password: f.password,
      });
      setDone(true);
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
          {done ? (
            <div className="success-box" role="status">
              <span className="success-mark"><Icon name="check" size={28} /></span>
              <h1>Welcome, {f.name.split(' ')[0]}.</h1>
              <p className="auth-sub">Your account has been created.</p>
              <Link className="btn btn-jos" to="/shop">Start shopping</Link>
            </div>
          ) : (
            <>
              <h1>Register</h1>
              <p className="auth-sub">Create an account to shop and book with us.</p>
              {errors.form && <div className="notice mb-3" role="alert">{errors.form}</div>}
              <form onSubmit={submit} noValidate>
                <Field id="reg-name" label="Full name" error={errors.name}>
                  <input id="reg-name" className={'form-control' + bad('name')} value={f.name}
                    onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />
                </Field>
                <Field id="reg-email" label="Email address" error={errors.email}>
                  <input id="reg-email" type="email" className={'form-control' + bad('email')} value={f.email}
                    onChange={set('email')} autoComplete="email" aria-invalid={!!errors.email} />
                </Field>
                <Field id="reg-password" label="Password" error={errors.password} hint="At least 8 characters.">
                  <input id="reg-password" type="password" className={'form-control' + bad('password')} value={f.password}
                    onChange={set('password')} autoComplete="new-password" aria-invalid={!!errors.password} />
                </Field>
                <Field id="reg-confirm" label="Confirm password" error={errors.confirm}>
                  <input id="reg-confirm" type="password" className={'form-control' + bad('confirm')} value={f.confirm}
                    onChange={set('confirm')} autoComplete="new-password" aria-invalid={!!errors.confirm} />
                </Field>
                <button type="submit" className="btn btn-jos" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
              </form>
              <p className="auth-foot">Already have an account? <Link to="/login">Log in</Link></p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
