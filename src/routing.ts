import { useCallback, useEffect, useState } from 'react';

/** A parsed hash route: `#/table` is `{ page: 'table', rest: '' }`, `#/tabs/runs` is `{ page: 'tabs', rest: 'runs' }`. */
export interface HashRoute {
  page: string;
  rest: string;
}

/** Splits a location hash (`#/<page>/<rest>`) into its page and the rest of the path. */
export const parseRoute = (hash: string): HashRoute => {
  const [page = '', ...rest] = hash.replace(/^#\/?/, '').split('/');
  return { page: decodeURIComponent(page), rest: rest.join('/') };
};

/** The hash for a page, for links: `routeHref('table')` is `#/table`. */
export const routeHref = (page: string) => `#/${encodeURIComponent(page)}`;

/**
 * Minimal hash router for the demo app: the page lives in the URL hash (`#/<page>`), so each page can be
 * linked to, survives a reload and works with Back and Forward. Unknown or missing pages resolve to
 * `fallback` (the first page by default). Returns the active page and a `navigate(page)` function.
 */
export const useHashRoute = (pages: string[], fallback = pages[0] ?? '') => {
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    // hashchange covers links and hand-edited URLs; popstate covers Back/Forward over pushState entries.
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const navigate = useCallback((page: string) => {
    // Already on that page (maybe on a sub-path such as a tab): leave the URL alone.
    if (parseRoute(window.location.hash).page !== page) {
      // pushState doesn't fire hashchange, so update state directly.
      window.history.pushState(null, '', routeHref(page));
    }
    setHash(window.location.hash);
  }, []);

  const { page } = parseRoute(hash);
  const activePage = pages.includes(page) ? page : fallback;
  return [activePage, navigate] as const;
};
