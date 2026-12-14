import { useState } from 'react';
import { useCart } from './CartContext.jsx';
import Photo from './Photo.jsx';
import { money } from '../utils.js';

export default function ProductCard({ p }) {
  const cart = useCart();
  const sizes = Array.isArray(p.sizes) && p.sizes.length ? p.sizes : null;
  const [size, setSize] = useState(sizes ? sizes[Math.min(1, sizes.length - 1)] : null);
  const art = p.art || { src: p.image || '', alt: p.name, focus: '50% 40%' };

  return (
    <article className="product-card">
      <div className="product-frame"><Photo {...art} /></div>
      <div className="product-meta">
        <div><h3>{p.name}</h3><p>{p.note}</p></div>
        <span className="price">{money(p.price)}</span>
      </div>
      {sizes && (
        <div className="size-row" role="group" aria-label={'Size for ' + p.name}>
          {sizes.map((s) => (
            <button key={s} type="button" aria-pressed={size === s}
              className={'size-btn' + (size === s ? ' on' : '')} onClick={() => setSize(s)}>{s}</button>
          ))}
        </div>
      )}
      <button className="btn btn-jos-outline w-100" onClick={() => cart.add(p, size)}>Add to bag</button>
    </article>
  );
}
