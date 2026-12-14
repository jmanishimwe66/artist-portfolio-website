/* A tiny History-API router, so the project needs no extra packages.
   Use <Link to="/shop?category=fashion">, useRouter() and usePageTitle(). */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

function readLocation() {
  let path = window.location.pathname;
  if (BASE && path.startsWith(BASE)) path = path.slice(BASE.length);
  path = path.replace(/\/+$/, '') || '/';
  return { path, search: window.location.search, hash: window.location.hash };
}

const RouterContext = createContext(null);

export function Router({ children }) {
  const [loc, setLoc] = useState(readLocation);

  useEffect(() => {
    const onPop = () => setLoc(readLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    window.history[replace ? 'replaceState' : 'pushState']({}, '', BASE + to);
    setLoc(readLocation());
  }, []);

  /* New page: go to top, or to the #section in the link */
  useEffect(() => {
    if (loc.hash) {
      const el = document.getElementById(decodeURIComponent(loc.hash.slice(1)));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [loc.path, loc.hash]);

  const value = useMemo(() => ({ ...loc, navigate }), [loc, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export const useRouter = () => useContext(RouterContext);

export function Link({ to, onClick, children, ...rest }) {
  const { navigate } = useRouter();
  function handle(e) {
    if (onClick) onClick(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  }
  return <a href={BASE + to} onClick={handle} {...rest}>{children}</a>;
}

export function usePageTitle(title) {
  useEffect(() => { document.title = title; }, [title]);
}
