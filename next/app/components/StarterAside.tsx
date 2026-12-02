import type { ReactNode } from 'react';
import type { EventLogEntry } from '../lib/event-log';

/**
 * What the page shows, the code that draws the form in a drawer, the events the form has sent, and
 * how to run the starter. This is the starter's presentation and isn't needed to use Formie. The
 * route owns the event log and the code, because it listens to the mounted form and knows which
 * request it made, so this only lays them out.
 */
export function StarterAside({ about, code, events }: { about: ReactNode; code: ReactNode; events: ReactNode }) {
    return (
        <div className="space-y-8">
            <p className="text-slate-600">{about}</p>

            <section>
                <h2 className="font-semibold">Code</h2>
                <p className="mt-1 text-slate-500">The files behind this page, as they run, and what Craft sends back.</p>
                {code}
            </section>

            <section>
                <h2 className="font-semibold">Events</h2>
                <p className="mt-1 text-slate-500">What the form tells the app, through its <code>formie:*</code> events.</p>
                {events}
            </section>

            <section>
                <h2 className="font-semibold">Run it locally</h2>
                <p className="mt-1 text-slate-500">With the Craft site and packages installed as the README describes:</p>
                <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs leading-5 text-slate-700">npm run dev --prefix next</pre>
            </section>
        </div>
    );
}

/** The `formie:*` events the form has sent, newest first, each opening to its payload. */
export function EventLog({ entries, onClear }: { entries: EventLogEntry[]; onClear: () => void }) {
    if (!entries.length) {
        return <p className="mt-3 text-slate-400">Nothing yet. Change a field or submit.</p>;
    }

    return (
        <>
            <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-slate-500">
                    {entries.length} {entries.length === 1 ? 'event' : 'events'}
                </span>
                <button type="button" onClick={onClear} className="text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline">
                    Clear log
                </button>
            </div>

            <ol className="mt-2 space-y-1.5" aria-live="polite">
                {entries.map((entry) => (
                    <li key={entry.id}>
                        <details className="rounded-lg border border-slate-200 px-3 py-2">
                            <summary className="cursor-pointer list-none">
                                <span className="flex items-start justify-between gap-2">
                                    <span className="min-w-0 truncate text-xs font-semibold text-slate-900">{entry.name}</span>
                                    <span className="shrink-0 text-[11px] text-slate-500">{entry.time}</span>
                                </span>
                                <span className="block truncate text-[11px] text-slate-500">{entry.summary}</span>
                            </summary>
                            <pre className="mt-2 max-h-64 overflow-auto rounded-md bg-slate-900 p-3 text-[11px] leading-4 text-slate-100">{entry.detail}</pre>
                        </details>
                    </li>
                ))}
            </ol>
        </>
    );
}
