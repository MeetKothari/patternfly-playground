import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { parseRoute, routeHref, useHashRoute } from './routing';

const PAGES = ['dashboard', 'table', 'tabs'];

const setHash = (hash: string) => {
  window.history.replaceState(null, '', hash ? `#${hash}` : window.location.pathname);
};

describe('parseRoute', () => {
  it('splits the page from the rest of the path', () => {
    expect(parseRoute('#/table')).toEqual({ page: 'table', rest: '' });
    expect(parseRoute('#/tabs/runs')).toEqual({ page: 'tabs', rest: 'runs' });
    expect(parseRoute('')).toEqual({ page: '', rest: '' });
    expect(parseRoute('#field-form')).toEqual({ page: 'field-form', rest: '' });
  });

  it('round-trips with routeHref', () => {
    expect(parseRoute(routeHref('field-form')).page).toBe('field-form');
  });
});

describe('useHashRoute', () => {
  afterEach(() => setHash(''));

  it('starts from the hash and falls back for unknown pages', () => {
    setHash('/table');
    expect(renderHook(() => useHashRoute(PAGES)).result.current[0]).toBe('table');

    setHash('/nope');
    expect(renderHook(() => useHashRoute(PAGES)).result.current[0]).toBe('dashboard');
  });

  it('writes the hash on navigate and follows hash changes', () => {
    const { result } = renderHook(() => useHashRoute(PAGES));

    act(() => result.current[1]('table'));
    expect(window.location.hash).toBe('#/table');
    expect(result.current[0]).toBe('table');

    act(() => {
      setHash('/tabs/runs');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(result.current[0]).toBe('tabs');
  });

  it('keeps a sub-path when navigating to the page already open', () => {
    setHash('/tabs/runs');
    const { result } = renderHook(() => useHashRoute(PAGES));

    act(() => result.current[1]('tabs'));
    expect(window.location.hash).toBe('#/tabs/runs');
  });
});
