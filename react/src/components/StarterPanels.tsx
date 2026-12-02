import type { EventLogEntry } from '../lib/event-log';

/**
 * The event log in the starter aside, shared by the REST and GraphQL pages. Like the rest of the
 * shell, it's presentation for the starter and isn't needed to use Formie.
 */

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
              <pre className="mt-2 max-h-64 overflow-auto rounded-md bg-slate-900 p-3 text-[11px] leading-4 text-slate-100">
                {entry.detail}
              </pre>
            </details>
          </li>
        ))}
      </ol>
    </>
  );
}
