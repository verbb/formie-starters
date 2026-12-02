import type { ReactNode } from 'react';
import { endpoint } from '../examples/craft';

/**
 * The chrome every starter shares, here and on the Craft site: the Formie mark and name linking
 * home, this starter's mark beside it, tabs for the rendering modes, chips for the form and theme,
 * the Verbb footer, and an aside with the code that draws the form, its events and how to run the
 * starter. None of it is needed to use Formie.
 */

// The starters' home page on the Craft site. The app talks to the same site for its forms, so that's
// the fallback when no separate URL is set.
const startersUrl = import.meta.env.VITE_STARTERS_URL || endpoint;

export function StarterHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-3 px-6 py-4">
        <a href={startersUrl} className="flex items-center gap-2.5 text-lg font-semibold">
          <FormieLogo className="size-7" />
          Formie Starters
        </a>
        <svg viewBox="0 0 16 16" className="size-4 text-slate-300" aria-hidden="true">
          <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="flex items-center gap-2 text-lg font-semibold">
          <ReactLogo className="size-5" />
          React
        </span>
      </div>
    </header>
  );
}

export function StarterFooter() {
  return (
    <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-6 py-8 text-sm text-slate-500">
      <span>Drawn with <code>@verbb/formie-react</code>.</span>
      <a href="https://verbb.io" aria-label="Verbb" className="text-slate-300 hover:text-slate-400">
        <VerbbLogo className="h-4 w-auto" />
      </a>
    </footer>
  );
}

/**
 * A link that stays inside the app. Each keeps a real `href`, so starter URLs can be opened in a new
 * tab or shared, while an ordinary click updates the page without a reload.
 */
export type StarterLink = { id: string; label: string; href: string; title?: string };

type StarterNavigation = {
  toAppHref: (url: string) => string;
  navigate: (url: string) => void;
};

/** The rendering modes, as tabs above the demo. */
export function StarterTabs({ tabs, current, toAppHref, navigate }: { tabs: StarterLink[]; current: string } & StarterNavigation) {
  return (
    <nav aria-label="Rendering modes" className="mb-8 flex flex-wrap gap-x-6 border-b border-slate-200">
      {tabs.map((tab) => (
        <a
          key={tab.id}
          href={toAppHref(tab.href)}
          onClick={(event) => {
            event.preventDefault();
            navigate(tab.href);
          }}
          aria-current={tab.id === current ? 'page' : undefined}
          className="-mb-px border-b-2 border-transparent pb-3 text-sm text-slate-500 hover:text-slate-900 aria-[current=page]:border-slate-900 aria-[current=page]:font-semibold aria-[current=page]:text-slate-900"
        >
          {tab.label}
        </a>
      ))}
    </nav>
  );
}

/** Choosing between items, such as the forms and themes. Buttons use `aria-pressed`, links `aria-current`. */
export const pillClass = 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:border-slate-300 aria-pressed:border-indigo-300 aria-pressed:bg-indigo-50 aria-pressed:text-indigo-900 aria-[current=true]:border-indigo-300 aria-[current=true]:bg-indigo-50 aria-[current=true]:text-indigo-900';

/** A labelled group of chips, each linking to the same page with one option changed. */
export function StarterPicker({ label, options, current, toAppHref, navigate }: { label: string; options: StarterLink[]; current: string } & StarterNavigation) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <a
            key={option.id}
            href={toAppHref(option.href)}
            title={option.title}
            onClick={(event) => {
              event.preventDefault();
              navigate(option.href);
            }}
            aria-current={option.id === current ? 'true' : undefined}
            className={pillClass}
          >
            {option.label}
          </a>
        ))}
      </div>
    </div>
  );
}

/** Two columns: the demo, and the aside. */
export function StarterPage({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="min-w-0">{children}</div>
      <aside className="min-w-0 text-sm lg:sticky lg:top-6 lg:self-start">{aside}</aside>
    </div>
  );
}

/**
 * What the page shows, the code that draws the form in a drawer, the events the form has sent, and
 * how to run the starter.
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
        <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs leading-5 text-slate-700">npm run dev --prefix react</pre>
      </section>
    </div>
  );
}

function FormieLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 544.2 544.2" className={className} aria-hidden="true">
      <path d="M272.1 0C2.1 0 0 121.8 0 272.1s2.1 272.1 272.1 272.1 272.1-121.8 272.1-272.1S542.1 0 272.1 0z" fill="#ea3b3b" />
      <path d="M382.2 122.6H162.1c-13.8 0-25 11.2-25 25v249c0 13.8 11.2 25 25 25h220.1c13.8 0 25-11.2 25-25v-249c0-13.7-11.3-25-25-25zM272.1 363.3h-73.4c-10.1 0-18.3-8.2-18.3-18.3 0-10.1 8.2-18.3 18.3-18.3h73.4c10.1 0 18.3 8.2 18.3 18.3.1 10.1-8.2 18.3-18.3 18.3zm73.4-73.4H198.7c-10.1 0-18.3-8.2-18.3-18.3 0-10.1 8.2-18.3 18.3-18.3h146.8c10.1 0 18.3 8.2 18.3 18.3 0 10.1-8.2 18.3-18.3 18.3zm0-73.4H198.7c-10.1 0-18.3-8.2-18.3-18.3 0-10.1 8.2-18.3 18.3-18.3h146.8c10.1 0 18.3 8.2 18.3 18.3 0 10.1-8.2 18.3-18.3 18.3z" fill="#fff" />
    </svg>
  );
}

function ReactLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="-11.5 -10.232 23 20.463" className={className} aria-hidden="true">
      <circle r="2.05" fill="#149eca" />
      <g fill="none" stroke="#149eca" strokeWidth="1">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  );
}

function VerbbLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 148 33" className={className} aria-hidden="true">
      <path fill="currentColor" d={verbbPath} />
    </svg>
  );
}

const verbbPath = 'M49.508.392c-8.65 0-15.328 6.724-17.34 12.974C28.904 23.498 35.4 32.32 45.194 32.32c6.057 0 11.377-2.498 14.52-5.642 1.332-1.33.486-2.157-.53-2.685-.558-.29-2.22-1.125-2.22-1.125-.9-.46-2.062-.523-3.046.045-1.405.807-2.765 2.148-7.704 2.148-3.972 0-6.907-2.673-7.443-6.308 0 0 16.407-.055 22.168-.055 1.93 0 2.62-1.572 2.62-4.48 0-8.3-6.138-13.825-14.052-13.825zM39.73 13.326c1.7-3.31 5.194-5.676 8.933-5.676 3.737 0 6.564 2.367 7.333 5.676H39.73zM32.706.953c1.236 0 1.86 1.055 1.295 2.265L20.623 29.532c-.68 1.34-2.08 2.228-3.506 2.228h-5.835c-1.236 0-2.23-.777-2.48-1.942L3.558 5.584H1.707c-.594 0-1.08-.358-1.233-.908L.01 2.994c-.27-.97.594-2.04 1.647-2.04h7.98c1.12 0 2.01.726 2.194 1.796l3.596 20.798L25.604 2.574c.472-.97 1.476-1.62 2.502-1.62h4.6zm107.615.03c4.638.333 7.803 4.197 7.133 8.968-.324 2.31-1.51 4.395-3.16 5.99 1.64 1.678 2.505 4.09 2.124 6.805-.71 5.056-5.387 9.09-10.44 9.09l-14.02-.04c-1.012-.003-1.716-.825-1.574-1.838l.026-.19c1.723-2.055 2.922-4.48 3.298-7.17.357-2.523-.07-4.977-1.183-7.053 1.172-1.77 1.94-3.735 2.22-5.74.3-2.137.03-4.156-.686-5.93l.14-1.01c.15-1.072 1.145-1.94 2.217-1.938l13.903.057zm-1.477 21.303c.256-1.82-.735-3.29-2.212-3.307l.003-.006h-7.025l-.932 6.627 7.025-.005c1.484-.015 2.887-1.487 3.143-3.31zm1.746-12.11c.262-1.884-.74-3.414-2.24-3.414h-7.026l-.96 6.827h7.024c1.502 0 2.936-1.53 3.2-3.414zM113.194.956c4.638.334 7.803 4.198 7.133 8.967-.324 2.31-1.51 4.395-3.16 5.992 1.64 1.676 2.504 4.09 2.124 6.803-.71 5.057-5.387 9.09-10.44 9.09l-14.02-.04c-1.012-.003-1.716-.825-1.574-1.838l3.818-27.093C97.226 1.767 98.214.9 99.284.9h.008l13.903.057zm-1.477 21.304c.256-1.82-.735-3.292-2.212-3.307l.002-.006h-7.025l-.932 6.627 7.026-.006c1.483-.015 2.886-1.486 3.142-3.308zm1.746-12.11c.263-1.885-.738-3.415-2.24-3.415H104.2l-.96 6.828h7.023c1.502 0 2.936-1.53 3.2-3.413zm-21.2-1.44c0 4.94-4.24 9.76-9.49 9.76l7 10.615c1.154 1.872.094 2.66-1.446 2.66l-4.3.01c-1.303 0-2.643-1.024-3.388-2.357l-5.424-10.504h-1.15L72.59 29.398c-.183 1.3-1.385 2.358-2.688 2.358h-3.266c-1.3 0-2.208-1.057-2.024-2.358L68.28 3.305c.18-1.3 1.385-2.358 2.686-2.358h13.66l-.005.017c4.87.087 7.645 3.852 7.645 7.745zm-8.226 1.368c.265-1.887-.737-3.415-2.24-3.415h-6.012l-.96 6.828h6.013c1.5 0 2.933-1.528 3.198-3.412z';
