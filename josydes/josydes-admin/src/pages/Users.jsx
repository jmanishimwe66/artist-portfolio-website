import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from '../api/index.js';
import { Avatar, Confirm, Empty, Field, Icon, LoadError, Modal, PageHead, Status, fmtDate, useToast } from '../components/ui.jsx';

const EMPTY = { name: '', email: '', phone: '', role: 'customer', status: 'active', avatar: null };

function UserForm({ user, onSaved, onClose }) {
  const toast = useToast();
  const editing = !!user;
  const [f, setF] = useState(user ? { ...EMPTY, ...user } : EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function pickAvatar(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const url = await api.uploadImage(file);
      setF({ ...f, avatar: api.resolveAssetUrl(url) });
    } catch (err) { toast(err.message, 'bad'); }
  }

  async function save(e) {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Enter the full name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email address.';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const data = { name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), role: f.role, status: f.status, avatar: f.avatar };
      const saved = editing ? await api.updateUser(user.id, data) : await api.createUser(data);
      toast(editing ? 'Account updated.' : 'Account created.');
      onSaved(saved);
    } catch (err) {
      setErrors({ form: err.message });
      setBusy(false);
    }
  }

  async function reset() {
    try {
      await api.sendPasswordReset(user.id);
      toast('Password reset link sent to ' + user.email + '.');
    } catch (err) { toast(err.message, 'bad'); }
  }

  return (
    <Modal title={editing ? 'Edit account' : 'Add account'} onClose={onClose}
      footer={<>
        <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button type="submit" form="user-form" className="btn btn-dark" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create account'}</button>
      </>}>
      <form id="user-form" onSubmit={save} noValidate>
        {errors.form && <div className="alert" role="alert">{errors.form}</div>}

        <div className="avatar-edit">
          <Avatar user={{ name: f.name || '?', avatar: f.avatar }} size={72} />
          <div>
            <div className="btn-row">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current.click()}><Icon name="upload" size={15} />{f.avatar ? 'Change picture' : 'Add picture'}</button>
              {f.avatar && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setF({ ...f, avatar: null })}>Remove</button>}
            </div>
            <div className="hint">Profile picture, JPG or PNG.</div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickAvatar} />
        </div>

        <Field id="u-name" label="Full name" error={errors.name}>
          <input id="u-name" className={errors.name ? 'bad' : ''} value={f.name} onChange={set('name')} autoComplete="off" />
        </Field>
        <div className="grid-2">
          <Field id="u-email" label="Email address" error={errors.email}>
            <input id="u-email" type="email" className={errors.email ? 'bad' : ''} value={f.email} onChange={set('email')} autoComplete="off" />
          </Field>
          <Field id="u-phone" label="Phone (optional)">
            <input id="u-phone" type="tel" value={f.phone} onChange={set('phone')} autoComplete="off" />
          </Field>
        </div>
        <div className="grid-2">
          <Field id="u-role" label="Role">
            <select id="u-role" value={f.role} onChange={set('role')}>
              <option value="customer">Customer</option>
              <option value="staff">Staff</option>
            </select>
          </Field>
          <Field id="u-status" label="Status">
            <select id="u-status" value={f.status} onChange={set('status')}>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </Field>
        </div>
        {editing && (
          <button type="button" className="btn btn-outline btn-sm" onClick={reset}><Icon name="mail" size={15} />Send password reset link</button>
        )}
        {!editing && <p className="hint mb-0">The person sets their own password from a link sent to their email.</p>}
      </form>
    </Modal>
  );
}

export default function Users() {
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [role, setRole] = useState('all');
  const [form, setForm] = useState(null); // null | 'new' | user
  const [del, setDel] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () => api.listUsers({ search, status, role }).then(setUsers).catch((e) => { setError(e.message); setUsers([]); }),
    [search, status, role]
  );
  useEffect(() => {
    const t = setTimeout(load, search ? 200 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  async function toggle(u) {
    const next = u.status === 'active' ? 'suspended' : 'active';
    try {
      await api.updateUser(u.id, { status: next });
      toast(next === 'suspended' ? u.name + ' was suspended.' : u.name + ' was reactivated.');
      load();
    } catch (e) { toast(e.message, 'bad'); }
  }

  async function remove() {
    setBusy(true);
    try { await api.deleteUser(del.id); toast('Account deleted.'); setDel(null); load(); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHead title="User accounts" sub="People who registered on the website. Create, edit, suspend or delete accounts.">
        <button className="btn btn-dark" onClick={() => setForm('new')}><Icon name="plus" size={17} />Add account</button>
      </PageHead>

      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={17} />
          <input type="search" placeholder="Search by name or email" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search accounts" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option><option value="active">Active</option><option value="suspended">Suspended</option>
        </select>
        <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role">
          <option value="all">All roles</option><option value="customer">Customers</option><option value="staff">Staff</option>
        </select>
      </div>

      {error && <LoadError message={error} />}

      {!users ? <p className="muted">Loading…</p> : users.length === 0 ? (
        search || status !== 'all' || role !== 'all' ? (
          <Empty icon="users" title="No accounts match your search">Try another status, role or search.</Empty>
        ) : (
          <Empty icon="users" title="No accounts yet">
            The demo accounts have been removed. When the backend is connected, every person who registers on the website
            appears here automatically, and you can edit, suspend or delete their account.
          </Empty>
        )
      ) : (
        <div className="card table-card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Account</th><th>Phone</th><th>Role</th><th>Status</th><th>Orders</th><th>Joined</th><th className="right">Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="who-cell">
                        <Avatar user={u} size={40} />
                        <div><strong className="cell-title">{u.name}</strong><span className="muted small block">{u.email}</span></div>
                      </div>
                    </td>
                    <td className="nowrap muted">{u.phone || '—'}</td>
                    <td className="cap">{u.role}</td>
                    <td><Status value={u.status} /></td>
                    <td>{u.orders || 0}</td>
                    <td className="nowrap">{fmtDate(u.createdAt)}</td>
                    <td className="right nowrap">
                      <button className="icon-btn" onClick={() => setForm(u)} aria-label={'Edit ' + u.name} title="Edit"><Icon name="edit" /></button>
                      <button className="icon-btn" onClick={() => toggle(u)} aria-label={(u.status === 'active' ? 'Suspend ' : 'Reactivate ') + u.name} title={u.status === 'active' ? 'Suspend' : 'Reactivate'}><Icon name={u.status === 'active' ? 'pause' : 'play'} /></button>
                      <button className="icon-btn danger" onClick={() => setDel(u)} aria-label={'Delete ' + u.name} title="Delete"><Icon name="trash" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {form && <UserForm user={form === 'new' ? null : form} onClose={() => setForm(null)} onSaved={() => { setForm(null); load(); }} />}
      {del && <Confirm title="Delete account" busy={busy} message={`Delete ${del.name} (${del.email})? This cannot be undone.`} onConfirm={remove} onClose={() => setDel(null)} />}
    </>
  );
}
