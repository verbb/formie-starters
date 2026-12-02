import { useEffect, useMemo, useState } from 'react';
import { StarterFooter, StarterHeader, StarterTabs, type StarterLink } from './components/Starter';
import { FormPage } from './routes/FormPage';
import { stripAppBasePath, toAppHref } from './lib/routing';
import type { Mode, Transport } from './lib/demo-data';

type BrowserLocationState = {
  pathname: string;
  search: string;
};

// The four rendering modes, as tabs. Each opens on its default form and theme.
const MODE_TABS: StarterLink[] = [
  {
    id: 'server-rendered:rest',
    label: 'Server-rendered REST',
    href: '/server-rendered/rest?example=single-page&scenario=html-default-theme',
  },
  {
    id: 'server-rendered:graphql',
    label: 'Server-rendered GraphQL',
    href: '/server-rendered/graphql?example=single-page&scenario=html-default-theme',
  },
  {
    id: 'client-rendered:rest',
    label: 'Client-rendered REST',
    href: '/client-rendered/rest',
  },
  {
    id: 'client-rendered:graphql',
    label: 'Client-rendered GraphQL',
    href: '/client-rendered/graphql',
  },
];

function readBrowserLocation(): BrowserLocationState {
  if (typeof window === 'undefined') {
    return {
      pathname: '/server-rendered/rest',
      search: '',
    };
  }

  return {
    pathname: stripAppBasePath(window.location.pathname || '/server-rendered/rest'),
    search: window.location.search,
  };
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

function App() {
  const [location, setLocation] = useState<BrowserLocationState>(() => {
    return readBrowserLocation();
  });

  useEffect(() => {
    const onPopState = () => {
      setLocation(readBrowserLocation());
    };

    window.addEventListener('popstate', onPopState);

    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const navigate = (url: string, options?: { replace?: boolean }) => {
    const method = options?.replace ? 'replaceState' : 'pushState';
    window.history[method]({}, '', toAppHref(url));
    setLocation(readBrowserLocation());
  };

  const activeLocation = useMemo(() => {
    return normalizeLocation(location.pathname) || { mode: 'server-rendered' as const, transport: 'rest' as const };
  }, [location.pathname]);

  useEffect(() => {
    if (normalizeLocation(location.pathname)) {
      return;
    }

    navigate(`/server-rendered/rest${location.search}`, { replace: true });
  }, [location.pathname, location.search]);

  return (
    <>
      <StarterHeader />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <StarterTabs
          tabs={MODE_TABS}
          current={`${activeLocation.mode}:${activeLocation.transport}`}
          toAppHref={toAppHref}
          navigate={navigate}
        />

        <FormPage
          key={`${activeLocation.mode}:${activeLocation.transport}`}
          mode={activeLocation.mode}
          transport={activeLocation.transport}
          search={location.search}
          navigate={navigate}
          toAppHref={toAppHref}
        />
      </main>

      <StarterFooter />
    </>
  );
}

export default App;
