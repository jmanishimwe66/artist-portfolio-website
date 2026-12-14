import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { priceRwf } from '../utils.js';

const CartCtx = createContext(null);
const CART_KEY = 'josydes_cart_v3';

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    return Array.isArray(saved) ? saved.filter((i) => i && i.id && i.product) : [];
  } catch (_) {
    return [];
  }
}

export function CartProvider({ children }) {
  const [lines, setLines] = useState(loadCart);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(lines)); } catch (_) { /* storage blocked */ }
  }, [lines]);

  const api = useMemo(() => ({
    items: lines,
    open,
    setOpen,
    count: lines.length,
    total: lines.reduce((s, i) => s + i.qty * priceRwf(i.product.price), 0),
    add(p, size) {
      const key = p.id + '|' + (size || '');
      const snapshot = {
        id: p.id,
        name: p.name,
        price: p.price,
        image: p.image || (p.art && p.art.src) || '',
        art: p.art || { src: p.image || '', alt: p.name, focus: '50% 40%' },
      };
      setLines((prev) =>
        prev.find((l) => l.key === key)
          ? prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l))
          : [...prev, { key, id: p.id, size: size || null, qty: 1, product: snapshot }]
      );
      setOpen(true);
    },
    change(key, d) {
      setLines((prev) => prev.map((l) => (l.key === key ? { ...l, qty: l.qty + d } : l)).filter((l) => l.qty > 0));
    },
    remove(key) { setLines((prev) => prev.filter((l) => l.key !== key)); },
    clear() { setLines([]); },
  }), [lines, open]);

  return <CartCtx.Provider value={api}>{children}</CartCtx.Provider>;
}

export const useCart = () => useContext(CartCtx);
