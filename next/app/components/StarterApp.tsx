"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { StarterTabs } from './StarterTabs';
import { FormPage } from '../routes/FormPage';
import { stripAppBasePath, toAppHref } from '../lib/routing';
import type { Mode, Transport } from '../lib/demo-data';
import type { Sources } from '../lib/sources';

type StarterAppProps = {
  // Read from disk when the page is built, and passed down because the whole starter is one client app.
  sources: Sources;
  initialPathname?: string;
  initialSearch?: string;
};

// `navigate()` sends this after changing the URL, as the browser sends `popstate` for back and forward.
const NAVIGATE_EVENT = 'starter:navigate';

function subscribeToLocation(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange);
  window.addEventListener(NAVIGATE_EVENT, onChange);

  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(NAVIGATE_EVENT, onChange);
  };
}

function readBrowserLocation(): string {
  return `${stripAppBasePath(window.location.pathname || '/')}${window.location.search}`;
}

function normalizeLocation(pathname: string): { mode: Mode; transport: Transport } | null {
  const normalizedPathname = pathname === '/' ? '/server-rendered/rest' : pathname;
  const segments = normalizedPathname.split('/').filter(Boolean);

  if (segments.length < 2) {
    return null;
  }

  const [mode, transport] = segments;

  if ((mode === 'server-rendered' || mode === 'client-rendered') && (transport === 'rest' || transport === 'graphql')) {
    return {
      mode,
      transport,
    };
  }

  return null;
}

export default function StarterApp({ sources, initialPathname = '/server-rendered/rest', initialSearch = '' }: StarterAppProps) {
  // The pages are built ahead of time without a query string, so the form and theme in the URL are
  // only known in the browser. React hydrates with the location the page was built for, which keeps
  // the markup matching, then renders again straight away with the browser's.
  const getBuiltLocation = useCallback(() => `${initialPathname || '/'}${initialSearch}`, [initialPathname, initialSearch]);
  const current = useSyncExternalStore(subscribeToLocation, readBrowserLocation, getBuiltLocation);
  const location = useMemo(() => {
    const url = new URL(current, 'https://starter.test');

    return { pathname: url.pathname, search: url.search };
  }, [current]);

  const navigate = (url: string, options?: { replace?: boolean }) => {
    const method = options?.replace ? 'replaceState' : 'pushState';
    window.history[method]({}, '', toAppHref(url));
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
  };

  const activeLocation = useMemo(() => {
    return normalizeLocation(location.pathname) || { mode: 'server-rendered' as const, transport: 'rest' as const };
  }, [location.pathname]);

  useEffect(() => {
    if (normalizeLocation(location.pathname)) {
      return;
    }

    window.history.replaceState({}, '', toAppHref(`/server-rendered/rest${location.search}`));
  }, [location.pathname, location.search]);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <StarterTabs active={activeLocation} navigate={navigate} />

      <FormPage
        key={`${activeLocation.mode}:${activeLocation.transport}`}
        mode={activeLocation.mode}
        transport={activeLocation.transport}
        sources={sources}
        search={location.search}
        navigate={navigate}
        toAppHref={toAppHref}
      />
    </main>
  );
}
