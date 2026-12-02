'use client';

import { toAppHref } from '../lib/routing';

export type StarterLocation = {
    mode: 'server-rendered' | 'client-rendered';
    transport: 'rest' | 'graphql';
};

// Each tab opens its route with that route's default form and theme.
const TABS: Array<StarterLocation & { label: string; href: string }> = [
    {
        mode: 'server-rendered',
        transport: 'rest',
        label: 'Server-rendered REST',
        href: '/server-rendered/rest?example=single-page&scenario=html-default-theme',
    },
    {
        mode: 'server-rendered',
        transport: 'graphql',
        label: 'Server-rendered GraphQL',
        href: '/server-rendered/graphql?example=single-page&scenario=html-default-theme',
    },
    {
        mode: 'client-rendered',
        transport: 'rest',
        label: 'Client-rendered REST',
        href: '/client-rendered/rest',
    },
    {
        mode: 'client-rendered',
        transport: 'graphql',
        label: 'Client-rendered GraphQL',
        href: '/client-rendered/graphql',
    },
];

/**
 * The four rendering modes, as tabs above the demo. They're presentation for the starter and
 * aren't needed to use Formie. The whole starter is one client app, so the tabs change the URL
 * through `navigate` instead of loading a new page, which keeps the static export working.
 */
export function StarterTabs({ active, navigate }: { active: StarterLocation; navigate: (url: string) => void }) {
    return (
        <nav aria-label="Rendering modes" className="mb-8 flex flex-wrap gap-x-6 border-b border-slate-200">
            {TABS.map((tab) => (
                <a
                    key={`${tab.mode}:${tab.transport}`}
                    href={toAppHref(tab.href)}
                    onClick={(event) => {
                        event.preventDefault();
                        navigate(tab.href);
                    }}
                    aria-current={tab.mode === active.mode && tab.transport === active.transport ? 'page' : undefined}
                    className="-mb-px border-b-2 border-transparent pb-3 text-sm text-slate-500 hover:text-slate-900 aria-[current=page]:border-slate-900 aria-[current=page]:font-semibold aria-[current=page]:text-slate-900"
                >
                    {tab.label}
                </a>
            ))}
        </nav>
    );
}
