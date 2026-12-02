'use client';

import { useId } from 'react';

export type StarterPickerOption = {
    id: string;
    label: string;
    href: string;
};

/**
 * A labelled row of chips above the demo, such as the form or the theme. Each chip is a link to
 * the same route with a different query string, so the choice survives a reload and can be shared.
 * This is presentation for the starter and isn't needed to use Formie.
 */
export function StarterPicker({
    label,
    options,
    current,
    navigate,
    toAppHref,
}: {
    label: string;
    options: StarterPickerOption[];
    current: string;
    navigate: (url: string) => void;
    toAppHref: (url: string) => string;
}) {
    const labelId = useId();

    return (
        <div role="group" aria-labelledby={labelId}>
            <p id={labelId} className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
            <div className="flex flex-wrap gap-2">
                {options.map((option) => (
                    <a
                        key={option.id}
                        href={toAppHref(option.href)}
                        onClick={(event) => {
                            event.preventDefault();
                            navigate(option.href);
                        }}
                        aria-current={option.id === current ? 'true' : undefined}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:border-slate-300 aria-[current=true]:border-indigo-300 aria-[current=true]:bg-indigo-50 aria-[current=true]:text-indigo-900"
                    >
                        {option.label}
                    </a>
                ))}
            </div>
        </div>
    );
}
