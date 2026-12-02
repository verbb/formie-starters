'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { highlightCode, type HighlightLanguage } from '../lib/highlight';

/** A file shown in the drawer: its path in the starters repository, and its source as it runs. */
export type CodeFile = { path: string; source: string };

// Where the repository's files are browsed. Each file links to its own page there.
const repository = 'https://github.com/verbb/formie-starters/blob/main';

const languages: Record<string, HighlightLanguage> = { ts: 'typescript', tsx: 'tsx' };

// The drawer's last entry, after the files, is what Craft sends back for the form.
type Response = { status: 'loading' } | { status: 'loaded'; json: string } | { status: 'failed'; message: string };

/**
 * "View the code" and the drawer it opens: the files behind the page, read from the starter's own
 * source, so what's shown is what runs, and Craft's response for the form, fetched when it's chosen.
 * A native `<dialog>` gives the focus trap, Escape to close and the backdrop, the same in every
 * starter.
 */
export function CodeDrawer({ title, files, loadResponse }: { title: string; files: CodeFile[]; loadResponse: () => Promise<unknown> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(0);
  const [copied, setCopied] = useState(false);
  const [response, setResponse] = useState<Response>({ status: 'loading' });
  const showingResponse = current === files.length;
  // The drawer always has at least one file, but the fallback keeps strict index checks happy.
  const file = files[current] ?? files[0] ?? { path: '', source: '' };
  const code = showingResponse ? (response.status === 'loaded' ? response.json : '') : file.source;
  const language: HighlightLanguage = showingResponse ? 'json' : languages[file.path.split('.').pop() ?? ''] ?? 'tsx';
  const highlighted = useMemo(() => highlightCode(code, language), [code, language]);

  // The page swaps `loadResponse` when the form or theme changes, so the response is fetched again.
  useEffect(() => {
    if (!showingResponse) {
      return;
    }

    let active = true;
    setResponse({ status: 'loading' });
    loadResponse()
      .then((payload) => active && setResponse({ status: 'loaded', json: JSON.stringify(payload, null, 2) }))
      .catch((error: unknown) => active && setResponse({ status: 'failed', message: error instanceof Error ? error.message : 'Craft didn’t answer.' }));

    return () => {
      active = false;
    };
  }, [showingResponse, loadResponse]);

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const entryClass = 'shrink-0 rounded-md px-2 py-1.5 text-left font-mono break-all text-xs text-slate-600 hover:text-slate-900 aria-[current=true]:bg-white aria-[current=true]:font-semibold aria-[current=true]:text-slate-900 aria-[current=true]:ring-1 aria-[current=true]:ring-slate-200';

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
        <span aria-hidden="true" className="font-mono text-xs text-slate-500">&lt;/&gt;</span>
        View the code
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="code-drawer-title"
        // A click on the backdrop lands on the dialog itself, outside its panel.
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
        className="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-full max-w-[min(64rem,92vw)] border-l border-slate-200 bg-white p-0 text-slate-900 shadow-2xl starter-drawer max-md:max-w-none"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3">
            <h2 id="code-drawer-title" className="font-semibold">Code for {title}</h2>
            <button type="button" autoFocus onClick={() => dialog.current?.close()} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Close
            </button>
          </div>

          <div className="grid min-h-0 flex-1 md:grid-cols-[14rem_minmax(0,1fr)]">
            <nav aria-label="Files" className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 p-3 md:flex-col md:border-r md:border-b-0">
              {files.map((item, position) => (
                <button key={item.path} type="button" aria-current={position === current ? 'true' : undefined} onClick={() => setCurrent(position)} className={entryClass}>
                  {/* The path inside the starter, since the same names repeat across starters. */}
                  {item.path.split('/').slice(1).join('/')}
                </button>
              ))}
              <button type="button" aria-current={showingResponse ? 'true' : undefined} onClick={() => setCurrent(files.length)} className={`${entryClass} md:mt-3 md:border-t md:border-slate-200 md:pt-3`}>
                Craft’s response
              </button>
            </nav>

            <div className="flex min-h-0 min-w-0 flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-2 text-xs text-slate-500">
                <span className="font-mono">{showingResponse ? 'What Craft sends for this form, fetched live' : file.path}</span>
                <span className="flex gap-4">
                  {!showingResponse ? <a href={`${repository}/${file.path}`} target="_blank" rel="noreferrer" className="text-indigo-700 hover:underline">View on GitHub</a> : null}
                  {code ? <button type="button" onClick={copy} className="hover:text-slate-900">{copied ? 'Copied' : 'Copy'}</button> : null}
                </span>
              </div>
              {showingResponse && response.status === 'failed' ? (
                <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{response.message}</div>
              ) : showingResponse && response.status === 'loading' ? (
                <p className="m-4 text-sm text-slate-500">Asking Craft…</p>
              ) : (
                // Prism escapes the code it colours, and the code is the starter's own or Craft's JSON.
                <pre className="demo-code min-h-0 flex-1 overflow-auto bg-slate-950 p-4 text-[13px] leading-6 text-slate-100">
                  <code className={`language-${language}`} dangerouslySetInnerHTML={{ __html: highlighted }} />
                </pre>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
