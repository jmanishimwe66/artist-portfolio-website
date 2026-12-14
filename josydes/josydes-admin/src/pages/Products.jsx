import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from '../api/index.js';
import { Confirm, Empty, Field, Icon, LoadError, Modal, PageHead, Pic, Status, fmtMoney, useToast } from '../components/ui.jsx';

const FILTERS = [{ id: 'all', label: 'All products' }, { id: 'fashion', label: 'Fashion' }, { id: 'candles', label: 'Candles' }];
const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

function ProductForm({ product, onClose, onSaved }) {
  const toast = useToast();
  const editing = !!product;
  const initialRwf = product && product.price && typeof product.price === 'object' ? product.price.rwf : (product ? product.price : 0);
  const initialUsd = product && product.price && typeof product.price === 'object' && product.price.usd != null ? product.price.usd : '';

  const [f, setF] = useState(product ? {
    ...product,
    priceRwf: initialRwf ?? 0,
    priceUsd: initialUsd,
  } : {
    name: '', category: 'fashion', priceRwf: 0, priceUsd: '', stock: 0, note: '', sizes: [], active: true, image: null,
  });
  const [sizes, setSizes] = useState(
    (product && Array.isArray(product.sizes) ? product.sizes : []).map((s) => String(s).toUpperCase())
  );
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const preview = file ? URL.createObjectURL(file) : f.image;

  function toggleSize(sz) {
    setSizes((prev) => (prev.includes(sz) ? prev.filter((x) => x !== sz) : [...prev, sz]));
  }

  async function save(e) {
    e.preventDefault();
    const er = {};
    if (!String(f.name).trim()) er.name = 'Enter the product name.';
    if (f.priceRwf === '' || Number(f.priceRwf) < 0) er.priceRwf = 'Enter a valid RWF price (0 or higher).';
    if (f.priceUsd !== '' && Number(f.priceUsd) < 0) er.priceUsd = 'USD price must be 0 or higher.';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const price = {
        rwf: Math.round(Number(f.priceRwf) || 0),
        usd: f.priceUsd === '' || f.priceUsd === null ? null : Number(f.priceUsd),
      };
      const data = {
        name: String(f.name).trim(),
        category: f.category,
        price,
        stock: Number(f.stock) || 0,
        note: String(f.note || '').trim(),
        sizes: f.category === 'candles' ? [] : sizes,
        image: f.image || null,
        active: !!f.active,
      };
      if (editing) await api.updateProduct(product.id, { ...data, file });
      else await api.createProduct({ ...data, file });
      toast(editing ? 'Product updated.' : 'Product added.');
      onSaved();
    } catch (err) {
      setErrors({ form: err.message, ...(err.fieldErrors || {}) });
      setBusy(false);
    }
  }

  return (
    <Modal title={editing ? 'Edit product' : 'Add product'} onClose={onClose}
      footer={<>
        <button className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-dark" type="submit" form="product-form" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add product'}</button>
      </>}>
      <form id="product-form" onSubmit={save} noValidate>
        {errors.form && <div className="alert" role="alert">{errors.form}</div>}

        <div className="avatar-edit">
          <div className="form-pic"><Pic src={preview} alt={f.name} name={f.name} /></div>
          <div>
            <div className="btn-row">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => input.current.click()}><Icon name="upload" size={15} />{preview ? 'Change picture' : 'Add picture'}</button>
              {preview && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setFile(null); setF({ ...f, image: null }); }}>Remove</button>}
            </div>
            <div className="hint">Stored on the server (JPG, PNG or WebP, max 5 MB).</div>
          </div>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { setFile(e.target.files[0] || null); e.target.value = ''; }} />
        </div>

        <Field id="p-name" label="Product name" error={errors.name}>
          <input id="p-name" className={errors.name ? 'bad' : ''} value={f.name} onChange={set('name')} />
        </Field>
        <div className="grid-2">
          <Field id="p-cat" label="Category">
            <select id="p-cat" value={f.category} onChange={set('category')}>
              <option value="fashion">Fashion</option>
              <option value="candles">Candles</option>
            </select>
          </Field>
          <Field id="p-stock" label="In stock" hint="How many you have left.">
            <input id="p-stock" type="number" min="0" value={f.stock} onChange={set('stock')} />
          </Field>
        </div>
        <div className="grid-2">
          <Field id="p-rwf" label="Price (FRw)" error={errors.priceRwf}>
            <input id="p-rwf" type="number" min="0" step="100" className={errors.priceRwf ? 'bad' : ''} value={f.priceRwf} onChange={set('priceRwf')} />
          </Field>
          <Field id="p-usd" label="Price (USD, optional)" error={errors.priceUsd}>
            <input id="p-usd" type="number" min="0" step="0.01" placeholder="Optional" className={errors.priceUsd ? 'bad' : ''} value={f.priceUsd} onChange={set('priceUsd')} />
          </Field>
        </div>
        {f.category === 'fashion' && (
          <Field id="p-sizes" label="Available sizes">
            <div className="btn-row" role="group" aria-label="Available sizes">
              {SIZE_OPTIONS.map((sz) => (
                <button key={sz} type="button"
                  className={'btn btn-sm ' + (sizes.includes(sz) ? 'btn-dark' : 'btn-outline')}
                  aria-pressed={sizes.includes(sz)}
                  onClick={() => toggleSize(sz)}>
                  {sz}
                </button>
              ))}
            </div>
          </Field>
        )}
        <Field id="p-note" label="Short description">
          <textarea id="p-note" rows="2" value={f.note} onChange={set('note')} />
        </Field>
        <label className="check">
          <input type="checkbox" checked={!!f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} />
          <span>Show in the shop</span>
        </label>
      </form>
    </Modal>
  );
}

export default function Products() {
  const toast = useToast();
  const [category, setCategory] = useState('all');
  const [size, setSize] = useState('all');
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () => api.listProducts({ category, size, search }).then(setProducts).catch((e) => { setError(e.message); setProducts([]); }),
    [category, size, search]
  );

  useEffect(() => {
    const t = setTimeout(load, search ? 200 : 0);
    return () => clearTimeout(t);
  }, [load, search]);

  async function remove() {
    setBusy(true);
    try { await api.deleteProduct(del.id); toast('Product deleted.'); setDel(null); load(); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHead title="Products" sub="Change names, prices (FRw), pictures and stock for everything in the shop.">
        <button className="btn btn-dark" onClick={() => setForm('new')}><Icon name="plus" size={17} />Add product</button>
      </PageHead>

      <div className="tabs" role="tablist" aria-label="Filter products by category">
        {FILTERS.map((f) => (
          <button key={f.id} role="tab" aria-selected={category === f.id} className={'tab' + (category === f.id ? ' on' : '')} onClick={() => setCategory(f.id)}>{f.label}</button>
        ))}
      </div>

      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={17} />
          <input type="search" placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />
        </div>
        <select value={size} onChange={(e) => setSize(e.target.value)} aria-label="Filter by size">
          <option value="all">All sizes</option>
          {SIZE_OPTIONS.map((sz) => <option key={sz} value={sz.toLowerCase()}>Size {sz}</option>)}
        </select>
      </div>

      {error && <LoadError message={error} />}

      {!products ? <p className="muted">Loading…</p> : products.length === 0 ? (
        <Empty icon="tag" title="No products here" action={<button className="btn btn-dark" onClick={() => setForm('new')}>Add product</button>}>
          Nothing matches this search or category yet.
        </Empty>
      ) : (
        <div className="card table-card">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>In shop</th><th className="right">Actions</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="who-cell">
                        <span className="thumb"><Pic src={p.image} alt={p.name} name={p.name} /></span>
                        <div>
                          <strong className="cell-title">{p.name}</strong>
                          <span className="muted small block">{p.sizes && p.sizes.length ? p.sizes.join(' · ') : p.note}</span>
                        </div>
                      </div>
                    </td>
                    <td className="cap">{p.category}</td>
                    <td className="nowrap">
                      <strong>{fmtMoney(p.price, 'FRw')}</strong>
                      {p.price && typeof p.price === 'object' && p.price.usd != null && (
                        <span className="muted small block">${Number(p.price.usd).toFixed(2)}</span>
                      )}
                    </td>
                    <td>
                      {Number(p.stock || 0) <= 3
                        ? <span className="pill warn">{p.stock || 0} left</span>
                        : <span>{p.stock || 0}</span>}
                    </td>
                    <td><Status value={p.active === false ? 'no' : 'yes'} /></td>
                    <td className="right nowrap">
                      <button className="icon-btn" onClick={() => setForm(p)} aria-label={'Edit ' + p.name} title="Edit"><Icon name="edit" /></button>
                      <button className="icon-btn danger" onClick={() => setDel(p)} aria-label={'Delete ' + p.name} title="Delete"><Icon name="trash" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {form && <ProductForm product={form === 'new' ? null : form} onClose={() => setForm(null)} onSaved={() => { setForm(null); load(); }} />}
      {del && <Confirm title="Delete product" busy={busy} message={`Delete “${del.name}”? It will be removed from the shop. Orders already placed keep their history.`} onConfirm={remove} onClose={() => setDel(null)} />}
    </>
  );
}
