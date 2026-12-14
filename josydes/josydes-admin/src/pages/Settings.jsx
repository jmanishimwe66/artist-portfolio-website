import { useEffect, useRef, useState } from 'react';
import * as api from '../api/index.js';
import { Avatar, Field, Icon, PageHead, useToast } from '../components/ui.jsx';

const EMPTY_PASSWORD = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function Settings({ admin, onAdminChange }) {
  const toast = useToast();

  const [profile, setProfile] = useState({
    name: (admin && admin.name) || '',
    email: (admin && admin.email) || '',
    phone: (admin && admin.phone) || '',
    avatar: (admin && admin.avatar) || '',
    notificationEmail: (admin && admin.notificationEmail) || '',
    notifyEmailEnabled: admin ? admin.notifyEmailEnabled !== false : true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const [pw, setPw] = useState(EMPTY_PASSWORD);
  const [pwError, setPwError] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    api.getProfile()
      .then((p) => p && setProfile({
        name: p.name || '',
        email: p.email || '',
        phone: p.phone || '',
        avatar: p.avatar || '',
        notificationEmail: p.notificationEmail || '',
        notifyEmailEnabled: p.notifyEmailEnabled !== false,
      }))
      .catch(() => { /* the panel keeps the cached values */ });
  }, []);

  const set = (k) => (e) => setProfile({ ...profile, [k]: e.target.value });

  async function pickPicture(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await api.uploadImage(file);
      setProfile((p) => ({ ...p, avatar: url }));
      toast('Picture uploaded. Save your profile to keep it.');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function saveProfile(e) {
    e.preventDefault();
    setError('');
    if (!profile.name.trim()) { setError('Your full name is required.'); return; }
    if (!/^\S+@\S+\.\S+$/.test(profile.email.trim())) { setError('Enter a valid email address.'); return; }
    setSaving(true);
    try {
      const saved = await api.updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        avatar: profile.avatar || '',
        notificationEmail: profile.notificationEmail.trim(),
        notifyEmailEnabled: !!profile.notifyEmailEnabled,
      });
      setProfile((p) => ({ ...p, ...saved }));
      onAdminChange(saved);
      toast('Your profile has been saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    setPwError('');
    if (!pw.currentPassword) { setPwError('Enter your current password.'); return; }
    if (pw.newPassword.length < 8) { setPwError('Your new password must be at least 8 characters.'); return; }
    if (pw.newPassword !== pw.confirmPassword) { setPwError('The new password and its confirmation do not match.'); return; }
    setPwSaving(true);
    try {
      const res = await api.changePassword(pw);
      setPw(EMPTY_PASSWORD);
      toast((res && res.message) || 'Your password has been updated.');
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <>
      <PageHead title="Account settings" sub="Your own profile, contact details and password. These details are separate from customer accounts." />

      <form onSubmit={saveProfile} noValidate>
        {error && <div className="alert" role="alert">{error}</div>}

        <div className="settings-grid">
          <section className="card pad">
            <h2 className="setting-h">Personal information</h2>
            <p className="setting-sub">This is the name and picture shown in the admin panel.</p>

            <div className="avatar-edit">
              <Avatar user={{ name: profile.name, avatar: profile.avatar }} size={72} />
              <div>
                <input ref={fileRef} id="avatar-file" type="file" accept="image/*" hidden onChange={pickPicture} />
                <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current && fileRef.current.click()} disabled={uploading}>
                  <Icon name="upload" size={15} />{uploading ? 'Uploading…' : 'Change picture'}
                </button>
                {profile.avatar && (
                  <button type="button" className="btn btn-ghost btn-sm ml-auto" onClick={() => setProfile({ ...profile, avatar: '' })}>
                    Remove
                  </button>
                )}
                <div className="hint">JPG, PNG or WebP, up to 5 MB.</div>
              </div>
            </div>

            <Field id="p-name" label="Full name">
              <input id="p-name" value={profile.name} onChange={set('name')} autoComplete="name" />
            </Field>

            <Field id="p-role" label="Account type" hint="Administrator accounts are managed here only.">
              <input id="p-role" value="Administrator" readOnly />
            </Field>
          </section>

          <section className="card pad">
            <h2 className="setting-h">Contact information</h2>
            <p className="setting-sub">Used for your sign-in and for customer communication.</p>

            <Field id="p-email" label="Email address" hint="This is also your sign-in email.">
              <input id="p-email" type="email" value={profile.email} onChange={set('email')} autoComplete="email" />
            </Field>

            <Field id="p-phone" label="Phone number" hint="Include the country code, for example +250785435158.">
              <input id="p-phone" type="tel" value={profile.phone} onChange={set('phone')} autoComplete="tel" />
            </Field>

            {profile.phone && (
              <a className="text-link" href={api.whatsAppLink(profile.phone)} target="_blank" rel="noopener noreferrer">
                Test this number on WhatsApp
              </a>
            )}
          </section>

          <section className="card pad">
            <h2 className="setting-h">Profile preferences</h2>
            <p className="setting-sub">Where new order and booking emails are sent.</p>

            <Field id="p-notify" label="Notification email" hint="Leave empty to use the address set on the server.">
              <input id="p-notify" type="email" value={profile.notificationEmail} onChange={set('notificationEmail')} placeholder="Use the server address" />
            </Field>

            <label className="check">
              <input type="checkbox" checked={!!profile.notifyEmailEnabled}
                onChange={(e) => setProfile({ ...profile, notifyEmailEnabled: e.target.checked })} />
              <span>Email me when a customer places an order or books a session</span>
            </label>
            <p className="hint mb-0">WhatsApp messages are sent by the customer from their own phone, so they always arrive in the WhatsApp account for the number shown on the website.</p>
          </section>

        </div>

        <div className="save-row">
          <button className="btn btn-dark" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>

      <form className="card pad settings-password" onSubmit={savePassword} noValidate>
        <h2 className="setting-h">Change password</h2>
        <p className="setting-sub">Enter your current password first. The new password needs at least 8 characters.</p>
        {pwError && <div className="alert" role="alert">{pwError}</div>}
        <div className="grid-3">
          <Field id="pw-current" label="Current password">
            <input id="pw-current" type="password" value={pw.currentPassword} autoComplete="current-password"
              onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          </Field>
          <Field id="pw-new" label="New password">
            <input id="pw-new" type="password" value={pw.newPassword} autoComplete="new-password"
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          </Field>
          <Field id="pw-confirm" label="Confirm new password">
            <input id="pw-confirm" type="password" value={pw.confirmPassword} autoComplete="new-password"
              onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })} />
          </Field>
        </div>
        <button className="btn btn-dark" type="submit" disabled={pwSaving}>
          {pwSaving ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </>
  );
}
