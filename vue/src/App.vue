<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import StarterFooter from './components/StarterFooter.vue';
import StarterHeader from './components/StarterHeader.vue';
import StarterTabs from './components/StarterTabs.vue';
import FormPage from './views/FormPage.vue';
import type { Mode, Transport } from './lib/demo-data';
import { stripAppBasePath, toAppHref } from './lib/routing';

type BrowserLocationState = {
  pathname: string;
  search: string;
};

// The four rendering modes, shown as the tabs above the demo. Each opens on its default form and theme.
const NAV_ITEMS: Array<{
  id: string;
  mode: Mode;
  transport: Transport;
  label: string;
  href: string;
}> = [
  {
    id: 'server-rendered/rest',
    mode: 'server-rendered',
    transport: 'rest',
    label: 'Server-rendered REST',
    href: '/server-rendered/rest?example=single-page&scenario=html-default-theme',
  },
  {
    id: 'server-rendered/graphql',
    mode: 'server-rendered',
    transport: 'graphql',
    label: 'Server-rendered GraphQL',
    href: '/server-rendered/graphql?example=single-page&scenario=html-default-theme',
  },
  {
    id: 'client-rendered/rest',
    mode: 'client-rendered',
    transport: 'rest',
    label: 'Client-rendered REST',
    href: '/client-rendered/rest',
  },
  {
    id: 'client-rendered/graphql',
    mode: 'client-rendered',
    transport: 'graphql',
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

const location = ref<BrowserLocationState>(readBrowserLocation());

const activeLocation = computed(() => {
  return normalizeLocation(location.value.pathname) || {
    mode: 'server-rendered' as const,
    transport: 'rest' as const,
  };
});

const activeTabId = computed(() => {
  return `${activeLocation.value.mode}/${activeLocation.value.transport}`;
});

function navigate(url: string, options?: { replace?: boolean }) {
  const method = options?.replace ? 'replaceState' : 'pushState';
  window.history[method]({}, '', toAppHref(url));
  location.value = readBrowserLocation();
}

function onPopState() {
  location.value = readBrowserLocation();
}

watch(
  () => [location.value.pathname, location.value.search] as const,
  () => {
    if (normalizeLocation(location.value.pathname)) {
      return;
    }
    navigate(`/server-rendered/rest${location.value.search}`, { replace: true });
  },
  {
    immediate: true,
  },
);

onMounted(() => {
  window.addEventListener('popstate', onPopState);
});

onUnmounted(() => {
  window.removeEventListener('popstate', onPopState);
});
</script>

<template>
  <StarterHeader />

  <main class="mx-auto max-w-5xl px-6 py-10">
    <StarterTabs :tabs="NAV_ITEMS" :current="activeTabId" :to-href="toAppHref" @select="navigate" />

    <FormPage
      :key="`${activeLocation.mode}:${activeLocation.transport}`"
      :mode="activeLocation.mode"
      :transport="activeLocation.transport"
      :search="location.search"
      @navigate="navigate"
    />
  </main>

  <StarterFooter />
</template>
