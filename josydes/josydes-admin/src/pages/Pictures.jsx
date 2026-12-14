import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from '../api/index.js';
import { CATEGORIES, IMAGE_SLOTS } from '../api/index.js';
import { Confirm, Field, Icon, LoadError, Modal, PageHead, useToast } from '../components/ui.jsx';

const label = (id) => (CATEGORIES.find((c) => c.id === id) || {}).label || id;
const slotLabel = (id) => (IMAGE_SLOTS.find((s) => s.id === (id || '')) || IMAGE_SLOTS[0]).label;

/* Add one or many pictures */
function AddPictures({ defaultCategory, onClose, onDone }) {
  const toast = useToast();
  const [category, setCategory] = useState(defaultCategory);
  const [slot, setSlot] = useState('');
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const input = useRef(null);

  const take = (list) => setFiles((p) => [...p, ...Array.from(list).filter((f) => f.type.startsWith('image/'))]);

  async function upload() {
    setBusy(true);
    let ok = 0;
    for (const file of files) {
      try { await api.addImage({ file, category, slot }); ok++; }
      catch (err) { toast(err.message, 'bad'); break; }
    }
    if (ok) toast(ok === 1 ? 'Picture added.' : ok + ' pictures added.');
    setBusy(false);
    if (ok) onDone();
  }

  return (
    <Modal title="Add pictures" onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-dark" disabled={!files.length || busy} onClick={upload}>{busy ? 'Uploading…' : files.length ? `Upload ${files.length} picture${files.length > 1 ? 's' : ''}` : 'Upload'}</button>
      </>}>
      <div className="grid-2">
        <Field id="p-cat" label="Category">
          <select id="p-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </Field>
        <Field id="p-slot" label="Where is it used?" hint="You can change this later.">
          <select id="p-slot" value={slot} onChange={(e) => setSlot(e.target.value)}>
            {IMAGE_SLOTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </Field>
      </div>
      <div className={'dropzone' + (drag ? ' drag' : '')} role="button" tabIndex={0}
        onClick={() => input.current.click()} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files); }}>
        <Icon name="upload" size={26} />
        <strong>Drop pictures here or click to choose</strong>
        <span>JPG, PNG or WebP. You can select several at once.</span>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { take(e.target.files); e.target.value = ''; }} />
      </div>
      {files.length > 0 && (
        <ul className="file-list">
          {files.map((f, i) => (
            <li key={i}>
              <img src={URL.createObjectURL(f)} alt="" onLoad={(e) => URL.revokeObjectURL(e.target.src)} />
              <span className="grow">{f.name}</span>
              <button className="icon-btn" aria-label={'Remove ' + f.name} onClick={() => setFiles(files.filter((_, j) => j !== i))}><Icon name="close" size={16} /></button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

/* Edit text / category / placement and swap the picture itself */
function EditPicture({ image, onClose, onSaved }) {
  const toast = useToast();
  const [alt, setAlt] = useState(image.alt);
  const [category, setCategory] = useState(image.category);
  const [slot, setSlot] = useState(image.slot || '');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const preview = file ? URL.createObjectURL(file) : image.src;

  async function save() {
    setBusy(true);
    try {
      await api.updateImage(image.id, { alt: alt.trim(), category, slot, file });
      toast('Picture updated.');
      onSaved();
    } catch (err) { toast(err.message, 'bad'); setBusy(false); }
  }

  return (
    <Modal title="Edit picture" onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-dark" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      </>}>
      <div className="edit-preview"><img src={preview} alt={alt} /></div>
      <button className="btn btn-outline btn-sm mb-3" onClick={() => input.current.click()}><Icon name="swap" size={15} />{file ? 'Choose a different file' : 'Replace picture'}</button>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { setFile(e.target.files[0] || null); e.target.value = ''; }} />
      <Field id="e-alt" label="Description" hint="Short text describing the picture. Used for accessibility and search.">
        <input id="e-alt" value={alt} onChange={(e) => setAlt(e.target.value)} />
      </Field>
      <div className="grid-2">
        <Field id="e-cat" label="Category">
          <select id="e-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </Field>
        <Field id="e-slot" label="Where is it used?">
          <select id="e-slot" value={slot} onChange={(e) => setSlot(e.target.value)}>
            {IMAGE_SLOTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </Field>
      </div>
    </Modal>
  );
}

export default function Pictures() {
  const toast = useToast();
  const [cat, setCat] = useState('all');
  const [images, setImages] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [del, setDel] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () => api.listImages({ category: cat }).then(setImages).catch((e) => { setError(e.message); setImages([]); }),
    [cat]
  );
  useEffect(() => { load(); }, [load]);

  async function remove() {
    setBusy(true);
    try { await api.deleteImage(del.id); toast('Picture deleted.'); setDel(null); load(); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHead title="Pictures" sub="Every picture on the website. Replace one, change its description or move it to another place.">
        <button className="btn btn-dark" onClick={() => setAdding(true)}><Icon name="plus" size={17} />Add pictures</button>
      </PageHead>

      <div className="tabs" role="tablist" aria-label="Picture category">
        {[{ id: 'all', label: 'All' }, ...CATEGORIES].map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} className={'tab' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}>{c.label}</button>
        ))}
      </div>

      {error && <LoadError message={error} />}

      {!images ? <p className="muted">Loading…</p> : images.length === 0 ? (
        <div className="card empty">
          <p>No pictures in this category yet.</p>
          <button className="btn btn-dark" onClick={() => setAdding(true)}>Add pictures</button>
        </div>
      ) : (
        <div className="pic-grid">
          {images.map((i) => (
            <figure className="pic" key={i.id}>
              <div className="pic-img"><img src={i.src} alt={i.alt} loading="lazy" /></div>
              <figcaption>
                <div className="pic-meta">
                  <strong title={i.alt}>{i.alt}</strong>
                  <span className="tag">{label(i.category)}</span>
                  <span className={'slot' + (i.slot ? ' on' : '')}>{i.slot ? slotLabel(i.slot) : 'Not placed on a page'}</span>
                </div>
                <div className="pic-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => setEditing(i)}><Icon name="edit" size={15} />Edit</button>
                  <button className="icon-btn danger" onClick={() => setDel(i)} aria-label={'Delete ' + i.alt} title="Delete"><Icon name="trash" /></button>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {adding && <AddPictures defaultCategory={cat === 'all' ? 'fashion' : cat} onClose={() => setAdding(false)} onDone={() => { setAdding(false); load(); }} />}
      {editing && <EditPicture image={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
      {del && <Confirm title="Delete picture" busy={busy} message={`Delete “${del.alt}”? It will no longer be available on the website.`} onConfirm={remove} onClose={() => setDel(null)} />}
    </>
  );
}
