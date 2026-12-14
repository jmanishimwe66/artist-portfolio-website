import { useEffect, useMemo, useState } from 'react';
import { Link, useRouter, usePageTitle } from '../router.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { listProducts } from '../api.js';
import { priceRwf } from '../utils.js';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'candles', label: 'Candle scents' },
];

const fromSearch = (search) => {
  const c = new URLSearchParams(search).get('category');
  return CATEGORIES.some((x) => x.id === c) ? c : 'all';
};

export default function Shop() {
  usePageTitle('Shop | JOSYDES');
  const { search } = useRouter();
  const [cat, setCat] = useState(() => fromSearch(search));
  const [sort, setSort] = useState('featured');
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { setCat(fromSearch(search)); }, [search]);

  useEffect(() => {
    let cancelled = false;
    setError('');
    listProducts({ category: cat, active: true })
      .then((data) => { if (!cancelled) setProducts(data); })
      .catch((err) => { if (!cancelled) { setError(err.message); setProducts([]); } });
    return () => { cancelled = true; };
  }, [cat]);

  const list = useMemo(() => {
    const items = products || [];
    if (sort === 'low') return [...items].sort((a, b) => priceRwf(a.price) - priceRwf(b.price));
    if (sort === 'high') return [...items].sort((a, b) => priceRwf(b.price) - priceRwf(a.price));
    return items;
  }, [products, sort]);

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <h1>Fashion and candle scents.</h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="shop-bar">
            <div className="tabs-row" role="group" aria-label="Filter by category">
              {CATEGORIES.map((c) => (
                <button key={c.id} className="tab-btn" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
            <div className="sort-wrap">
              <span aria-live="polite">{products ? `${list.length} products` : 'Loading…'}</span>
              <label htmlFor="sort" className="visually-hidden">Sort products</label>
              <select id="sort" className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </div>
          </div>

          {error && <div className="notice mb-4" role="alert">{error}</div>}

          {!products ? (
            <p className="text-muted">Loading products…</p>
          ) : list.length === 0 ? (
            <p className="text-muted">No products found in this category yet.</p>
          ) : (
            <div className="row g-4">
              {list.map((p) => (
                <div className="col-6 col-lg-4 col-xl-3" key={p.id}><ProductCard p={p} /></div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section pt-0">
        <div className="container">
          <div className="notice">
            Looking for something custom, a candle gift set or a wellness session voucher?{' '}
            <Link to="/contact" className="text-link">Contact us</Link> and we will put it together.
          </div>
        </div>
      </section>
    </div>
  );
}
