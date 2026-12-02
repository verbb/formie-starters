'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { FormieReactEvent } from '@verbb/formie-react';
import { CodeDrawer } from '../components/CodeDrawer';
import { StarterPage } from '../components/Starter';
import { EventLog, StarterAside } from '../components/StarterAside';
import { StarterPicker } from '../components/StarterPicker';
import { GraphqlClientForm } from '../examples/GraphqlClientForm';
import { GraphqlHtmlForm } from '../examples/GraphqlHtmlForm';
import { RestClientForm } from '../examples/RestClientForm';
import { RestHtmlForm } from '../examples/RestHtmlForm';
import { FORMS, THEMES, endpoint, graphqlEndpoint, resolveForm, resolveTheme, type DemoForm, type DemoTheme, type Mode, type Transport } from '../lib/demo-data';
import { createEventEntry, OBSERVED_FORMIE_EVENTS, type EventLogEntry } from '../lib/event-log';
import { requestGraphqlDefinitionEnvelopeResponse, requestGraphqlHtmlPayloadResponse, requestRestDefinitionEnvelope, requestRestHtmlPayload } from '../lib/server-payloads';
import type { Sources } from '../lib/sources';

/**
 * One rendering mode: the form drawn by the matching example in `app/examples`, with pickers for the
 * form and theme, and an aside with the example's code, Craft's response and the form's events. Only
 * the example is needed to use Formie.
 */

type FormPageProps = {
  mode: Mode;
  transport: Transport;
  sources: Sources;
  search: string;
  navigate: (url: string) => void;
  toAppHref: (url: string) => string;
};

function buildUrl(mode: Mode, transport: Transport, form: DemoForm, theme: DemoTheme): string {
  return `/${mode}/${transport}?example=${form.id}&scenario=${theme.id}`;
}

const transportLabels: Record<Transport, string> = { rest: 'REST', graphql: 'GraphQL' };

export function FormPage({ mode, transport, sources, search, navigate, toAppHref }: FormPageProps) {
  const [eventLog, setEventLog] = useState<EventLogEntry[]>([]);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const isClientRendered = mode === 'client-rendered';
  // Client-rendered mode always draws the single-page form with the app's own components, so it has
  // no form or theme to choose.
  const form = isClientRendered ? FORMS[0] : resolveForm(params.get('example'));
  const theme = isClientRendered ? THEMES[0] : resolveTheme(params.get('scenario'));
  const pushEvent = useCallback((name: string, detail: unknown) => {
    setEventLog((current) => [createEventEntry(name, detail), ...current].slice(0, 40));
  }, []);
  const onEvent = useCallback((event: FormieReactEvent) => pushEvent(event.name, event.payload), [pushEvent]);

  // What Craft sends the example for this form, for the drawer's response entry.
  const loadResponse = useCallback((): Promise<unknown> => {
    if (transport === 'rest') {
      return isClientRendered ? requestRestDefinitionEnvelope(endpoint, form.handle) : requestRestHtmlPayload(endpoint, form.handle, { ...theme.value });
    }

    return isClientRendered ? requestGraphqlDefinitionEnvelopeResponse(graphqlEndpoint, form.handle) : requestGraphqlHtmlPayloadResponse(graphqlEndpoint, form.handle, { ...theme.value });
  }, [form.handle, isClientRendered, theme.value, transport]);

  // A form Craft renders sends its `formie:*` events as DOM events, which bubble up to the preview.
  // A client-rendered form reports them through `onEvent` instead.
  useEffect(() => {
    const root = previewRef.current;

    if (!root || isClientRendered) {
      return;
    }

    setEventLog([]);

    const unbinds = OBSERVED_FORMIE_EVENTS.map((eventName) => {
      const handler = (event: Event) => pushEvent(eventName, (event as CustomEvent<unknown>).detail);
      root.addEventListener(eventName, handler);

      return () => root.removeEventListener(eventName, handler);
    });

    return () => unbinds.forEach((unbind) => unbind());
  }, [form.id, theme.id, isClientRendered, pushEvent]);

  let example: ReactNode;

  if (isClientRendered) {
    example = transport === 'rest' ? <RestClientForm formHandle={form.handle} onEvent={onEvent} /> : <GraphqlClientForm formHandle={form.handle} onEvent={onEvent} />;
  } else {
    example = transport === 'rest' ? <RestHtmlForm formHandle={form.handle} theme={theme.value} /> : <GraphqlHtmlForm formHandle={form.handle} theme={theme.value} />;
  }

  const about = isClientRendered ? (
    <>
      <code>&lt;FormieClientForm&gt;</code> loads the form’s definition over {transportLabels[transport]} and draws it with the app’s own React components, so the app owns the markup and styling. This page always shows the Single-page form.
    </>
  ) : (
    <>
      <code>useFormieHtml()</code> asks Craft over {transportLabels[transport]} for the form’s HTML and mounts it with Formie’s own behaviour. {theme.summary}
    </>
  );

  return (
    <StarterPage
      aside={(
        <StarterAside
          about={about}
          events={<EventLog entries={eventLog} onClear={() => setEventLog([])} />}
          code={<CodeDrawer title={`${form.title}, ${mode} over ${transportLabels[transport]}`} files={sources[`${mode}:${transport}`]} loadResponse={loadResponse} />}
        />
      )}
    >
      {!isClientRendered ? (
        <div className="mb-8 space-y-4">
          <StarterPicker
            label="Form"
            current={form.id}
            toAppHref={toAppHref}
            navigate={navigate}
            options={FORMS.map((item) => ({ id: item.id, label: item.title, href: buildUrl(mode, transport, item, theme) }))}
          />
          <StarterPicker
            label="Theme"
            current={theme.id}
            toAppHref={toAppHref}
            navigate={navigate}
            options={THEMES.map((item) => ({ id: item.id, label: item.title, href: buildUrl(mode, transport, form, item) }))}
          />
        </div>
      ) : null}

      <h1 className="text-3xl font-semibold tracking-tight">{form.title}</h1>

      {/* The key starts the example afresh for each form and theme. The custom styling theme's CSS is
          scoped to `data-scenario`. */}
      <div ref={previewRef} className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <div key={`${form.id}:${theme.id}`} className="demo-preview" data-scenario={theme.id}>
          {example}
        </div>
      </div>
    </StarterPage>
  );
}
