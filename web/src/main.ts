import './style.css';
import '@verbb/formie-browser/css/formie-base.css';
import '@verbb/formie-browser/css/formie-theme.css';
import { FORMS, THEMES, endpoint, graphqlEndpoint, resolveForm, resolveTheme, type DemoForm, type DemoTheme, type Mode, type Transport } from './demo-data';
import { mountClientForm } from './examples/client-form';
import { mountHtmlForm } from './examples/html-form';
import { createEventEntry, OBSERVED_FORMIE_EVENTS, type EventLogEntry } from './event-log';
import { highlightCode, type HighlightLanguage } from './highlight';
import { stripAppBasePath, toAppHref } from './routing';
import { requestGraphqlDefinitionEnvelopeResponse, requestGraphqlHtmlPayloadResponse, requestRestDefinitionEnvelope, requestRestHtmlPayload } from './server-payloads';
import { sources, type CodeFile } from './sources';

/*
 * The starter's presentation: the mode tabs, the form and theme chips, and the aside's code drawer
 * and event log. None of it is needed to use Formie. The form itself is mounted by an example in
 * `src/examples`, which the code drawer shows.
 */

type Route = { mode: Mode; transport: Transport };
type Page = { route: Route; form: DemoForm; theme: DemoTheme };
type Response = { status: 'loading' } | { status: 'loaded'; json: string } | { status: 'failed'; message: string };

const transportLabels: Record<Transport, string> = { rest: 'REST', graphql: 'GraphQL' };

// The four rendering modes, each its own route. Each opens on its default form and theme.
const MODE_TABS: Array<Route & { title: string; href: string }> = [
  { mode: 'server-rendered', transport: 'rest', title: 'Server-rendered REST', href: '/server-rendered/rest?example=single-page&scenario=html-default-theme' },
  { mode: 'server-rendered', transport: 'graphql', title: 'Server-rendered GraphQL', href: '/server-rendered/graphql?example=single-page&scenario=html-default-theme' },
  { mode: 'client-rendered', transport: 'rest', title: 'Client-rendered REST', href: '/client-rendered/rest' },
  { mode: 'client-rendered', transport: 'graphql', title: 'Client-rendered GraphQL', href: '/client-rendered/graphql' },
];

const repository = 'https://github.com/verbb/formie-starters/blob/main';
const languages: Record<string, HighlightLanguage> = { ts: 'typescript' };

let page: Page = readPage();
let eventLog: EventLogEntry[] = [];
// The drawer's chosen entry: a file's index, or the files' length for Craft's response.
let drawerEntry = 0;
let response: Response = { status: 'loading' };
let responseRequest = 0;
let removeForm: (() => void) | null = null;

function readRoute(pathname: string): Route | null {
  const [mode, transport] = (pathname === '/' ? '/server-rendered/rest' : pathname).split('/').filter(Boolean);

  if ((mode === 'server-rendered' || mode === 'client-rendered') && (transport === 'rest' || transport === 'graphql')) {
    return { mode, transport };
  }

  return null;
}

function readPage(): Page {
  const route = readRoute(stripAppBasePath(window.location.pathname || '/')) ?? { mode: 'server-rendered', transport: 'rest' };
  const params = new URLSearchParams(window.location.search);
  // Client-rendered mode always draws the single-page form, so it has no form or theme to choose.
  const isClientRendered = route.mode === 'client-rendered';

  return {
    route,
    form: isClientRendered ? FORMS[0] : resolveForm(params.get('example')),
    theme: isClientRendered ? THEMES[0] : resolveTheme(params.get('scenario')),
  };
}

function buildUrl(route: Route, form: DemoForm, theme: DemoTheme): string {
  return `/${route.mode}/${route.transport}?example=${form.id}&scenario=${theme.id}`;
}

function files(): CodeFile[] {
  return sources[page.route.mode];
}

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function render(): void {
  const { route, form, theme } = page;
  const isClientRendered = route.mode === 'client-rendered';

  document.querySelector('#mode-tabs')!.innerHTML = MODE_TABS.map((tab) => {
    const current = tab.mode === route.mode && tab.transport === route.transport;

    return `<a href="${escapeHtml(toAppHref(tab.href))}" data-nav class="starter-tab"${current ? ' aria-current="page"' : ''}>${escapeHtml(tab.title)}</a>`;
  }).join('');

  const groups = isClientRendered ? [] : [
    { id: 'form', label: 'Form', options: FORMS.map((item) => ({ title: item.title, hint: item.summary, href: buildUrl(route, item, theme), current: item.id === form.id })) },
    { id: 'theme', label: 'Theme', options: THEMES.map((item) => ({ title: item.title, hint: item.summary, href: buildUrl(route, form, item), current: item.id === theme.id })) },
  ];
  const pickers = document.querySelector<HTMLElement>('#pickers')!;
  pickers.hidden = !groups.length;
  pickers.innerHTML = groups.map((group) => `
    <div role="group" aria-labelledby="picker-${group.id}">
      <p id="picker-${group.id}" class="starter-picker-label">${group.label}</p>
      <div class="flex flex-wrap gap-2">
        ${group.options.map((option) => `<a href="${escapeHtml(toAppHref(option.href))}" title="${escapeHtml(option.hint)}" data-nav class="starter-pill"${option.current ? ' aria-current="true"' : ''}>${escapeHtml(option.title)}</a>`).join('')}
      </div>
    </div>
  `).join('');

  document.querySelector('#form-title')!.textContent = form.title;
  document.querySelector('#aside-intro')!.innerHTML = isClientRendered
    ? `<code>&lt;formie-client-form&gt;</code> loads the form’s definition from Craft over ${transportLabels[route.transport]} and draws it in the browser. This page always shows the Single-page form.`
    : `<code>&lt;formie-form&gt;</code> asks Craft over ${transportLabels[route.transport]} for the form’s HTML and mounts it with Formie’s own behaviour. ${escapeHtml(theme.summary)}`;

  mountForm();
  renderDrawer();
  renderEventLog();
}

// Mounts the page's example in the preview, replacing the last one.
function mountForm(): void {
  const { route, form, theme } = page;
  const surface = document.querySelector<HTMLElement>('#preview-surface')!;
  const inner = document.querySelector<HTMLElement>('#preview-inner')!;

  removeForm?.();
  inner.innerHTML = '';
  // The custom styling theme's CSS is scoped to `data-scenario`.
  surface.dataset.scenario = theme.id;

  const element = route.mode === 'client-rendered'
    ? mountClientForm(inner, { formHandle: form.handle, transport: route.transport })
    : mountHtmlForm(inner, { formHandle: form.handle, transport: route.transport, theme: theme.value });

  // Both elements send their `formie:*` events as DOM events, which bubble up to the preview.
  const handler = (event: Event) => {
    eventLog = [createEventEntry(event.type, (event as CustomEvent<unknown>).detail), ...eventLog].slice(0, 40);
    renderEventLog();
  };
  OBSERVED_FORMIE_EVENTS.forEach((name) => surface.addEventListener(name, handler));

  removeForm = () => {
    OBSERVED_FORMIE_EVENTS.forEach((name) => surface.removeEventListener(name, handler));
    element.remove();
  };
}

// Fills the drawer with the page's files and Craft's response, showing the chosen entry.
function renderDrawer(): void {
  const { route, form } = page;
  const pageFiles = files();
  const showingResponse = drawerEntry === pageFiles.length;
  const file = pageFiles[drawerEntry] ?? pageFiles[0];
  const entryClass = 'shrink-0 rounded-md px-2 py-1.5 text-left font-mono break-all text-xs text-slate-600 hover:text-slate-900 aria-[current=true]:bg-white aria-[current=true]:font-semibold aria-[current=true]:text-slate-900 aria-[current=true]:ring-1 aria-[current=true]:ring-slate-200';

  document.querySelector('#code-drawer-title')!.textContent = `Code for ${form.title}, ${route.mode} over ${transportLabels[route.transport]}`;
  // The path inside the starter, since the same names repeat across starters.
  document.querySelector('#code-drawer-files')!.innerHTML = [
    ...pageFiles.map((item, index) => `<button type="button" data-drawer-entry="${index}" class="${entryClass}"${index === drawerEntry ? ' aria-current="true"' : ''}>${escapeHtml(item.path.split('/').slice(1).join('/'))}</button>`),
    `<button type="button" data-drawer-entry="${pageFiles.length}" class="${entryClass} md:mt-3 md:border-t md:border-slate-200 md:pt-3"${showingResponse ? ' aria-current="true"' : ''}>Craft’s response</button>`,
  ].join('');

  const github = document.querySelector<HTMLAnchorElement>('#code-drawer-github')!;
  github.hidden = showingResponse;
  github.href = `${repository}/${file.path}`;
  document.querySelector('#code-drawer-label')!.textContent = showingResponse ? 'What Craft sends for this form, fetched live' : file.path;

  const code = showingResponse ? (response.status === 'loaded' ? response.json : '') : file.source;
  const language = showingResponse ? 'json' : languages[file.path.split('.').pop() ?? ''] ?? 'typescript';
  const copy = document.querySelector<HTMLButtonElement>('[data-code-copy]')!;
  copy.hidden = !code;
  copy.dataset.code = code;

  const body = document.querySelector('#code-drawer-body')!;

  if (showingResponse && response.status === 'failed') {
    body.innerHTML = `<div class="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">${escapeHtml(response.message)}</div>`;
  } else if (showingResponse && response.status === 'loading') {
    body.innerHTML = '<p class="m-4 text-sm text-slate-500">Asking Craft…</p>';
  } else {
    // Prism escapes the code it colours, and the code is the starter's own or Craft's JSON.
    body.innerHTML = `<pre class="demo-code min-h-0 flex-1 overflow-auto bg-slate-950 p-4 text-[13px] leading-6 text-slate-100"><code class="language-${language}">${highlightCode(code, language)}</code></pre>`;
  }
}

// What Craft sends the example for this form, fetched when the drawer's response entry is chosen.
function loadResponse(): void {
  const { route, form, theme } = page;
  const request = ++responseRequest;
  const isClientRendered = route.mode === 'client-rendered';
  const options = { ...theme.value };

  response = { status: 'loading' };
  renderDrawer();

  const loading = route.transport === 'rest'
    ? (isClientRendered ? requestRestDefinitionEnvelope(endpoint, form.handle) : requestRestHtmlPayload(endpoint, form.handle, options))
    : (isClientRendered ? requestGraphqlDefinitionEnvelopeResponse(graphqlEndpoint, form.handle) : requestGraphqlHtmlPayloadResponse(graphqlEndpoint, form.handle, options));

  loading
    .then((payload): Response => ({ status: 'loaded', json: JSON.stringify(payload, null, 2) }))
    .catch((error: unknown): Response => ({ status: 'failed', message: error instanceof Error ? error.message : 'Craft didn’t answer.' }))
    .then((result) => {
      // A later request, for another form or theme, wins.
      if (request === responseRequest) {
        response = result;
        renderDrawer();
      }
    });
}

function renderEventLog(): void {
  const root = document.querySelector('#event-log-root')!;

  if (!eventLog.length) {
    root.innerHTML = '<p class="mt-3 text-slate-400">Nothing yet. Change a field or submit.</p>';
    return;
  }

  // Newest first. Each entry opens to show the event's payload.
  root.innerHTML = `
    <div class="mt-3 flex items-center justify-between gap-3">
      <span class="text-slate-500">${eventLog.length} ${eventLog.length === 1 ? 'event' : 'events'}</span>
      <button type="button" id="clear-events" class="text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline">Clear log</button>
    </div>
    <ol class="mt-2 space-y-1.5">${eventLog.map((entry) => `
      <li>
        <details class="rounded-lg border border-slate-200 px-3 py-2">
          <summary class="cursor-pointer list-none">
            <span class="flex items-start justify-between gap-2">
              <span class="min-w-0 truncate text-xs font-semibold text-slate-900">${escapeHtml(entry.name)}</span>
              <span class="shrink-0 text-[11px] text-slate-500">${escapeHtml(entry.time)}</span>
            </span>
            <span class="block truncate text-[11px] text-slate-500">${escapeHtml(entry.summary)}</span>
          </summary>
          <pre class="mt-2 max-h-64 overflow-auto rounded-md bg-slate-900 p-3 text-[11px] leading-4 text-slate-100">${escapeHtml(entry.detail)}</pre>
        </details>
      </li>
    `).join('')}</ol>
  `;
}

// Moving to another page starts the form, the event log and the drawer afresh.
function showPage(): void {
  page = readPage();
  eventLog = [];
  drawerEntry = 0;
  response = { status: 'loading' };
  render();
}

function navigate(href: string): void {
  const url = new URL(href, window.location.origin);
  window.history.pushState({}, '', toAppHref(`${stripAppBasePath(url.pathname)}${url.search}`));
  showPage();
}

document.body.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null;
  const drawer = document.querySelector<HTMLDialogElement>('#code-drawer')!;

  if (!target) {
    return;
  }

  // A click on the backdrop lands on the dialog itself, outside its panel.
  if (target.closest('[data-code-open]')) {
    drawer.showModal();
  } else if (target.closest('[data-code-close]') || target === drawer) {
    drawer.close();
  } else if (target.closest('[data-code-copy]')) {
    const button = target.closest<HTMLButtonElement>('[data-code-copy]')!;
    void navigator.clipboard.writeText(button.dataset.code ?? '').then(() => {
      button.textContent = 'Copied';
      window.setTimeout(() => {
        button.textContent = 'Copy';
      }, 1500);
    });
  } else if (target.closest('[data-drawer-entry]')) {
    drawerEntry = Number(target.closest<HTMLElement>('[data-drawer-entry]')!.dataset.drawerEntry);

    if (drawerEntry === files().length) {
      loadResponse();
    } else {
      renderDrawer();
    }
  } else if (target.closest('a[data-nav]')) {
    // Mode tabs and chips are ordinary links, routed in place so the page doesn't reload.
    event.preventDefault();
    navigate(target.closest('a[data-nav]')!.getAttribute('href') ?? '/');
  } else if (target.closest('#clear-events')) {
    eventLog = [];
    renderEventLog();
  }
});

window.addEventListener('popstate', showPage);

// The header links to the starters' home page, the root of the Craft site the forms come from.
// Served from the Craft site itself, as the hosted build is, that's this site's own home page.
document.querySelector<HTMLAnchorElement>('#starters-home')!.href = new URL('/', new URL(endpoint, window.location.href)).href;

if (!readRoute(stripAppBasePath(window.location.pathname || '/'))) {
  window.history.replaceState({}, '', toAppHref('/server-rendered/rest?example=single-page&scenario=html-default-theme'));
}

render();
