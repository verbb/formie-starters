import type { FormieFieldComponentProps, FormieFieldProps } from '@verbb/formie-react';

/**
 * The app's own components for a client-rendered form. `Field` wraps every field, and `TextField`
 * replaces Formie's single-line text input. Every other input is still Formie's, placed inside `Field`
 * as `children`.
 */

export function Field({ field, errors, children }: FormieFieldProps) {
  // A Name field's first and last name are fields of their own, drawn inside the Name field's card.
  const isSubfield = field.type === 'name-first' || field.type === 'name-last';

  return (
    <div className={isSubfield ? 'starter-component-subfield' : 'starter-component-card'}>
      {field.label ? <label className={isSubfield ? 'starter-component-subfield-label' : 'starter-component-label'}>{field.label}</label> : null}
      {field.instructions && !isSubfield ? <p className="starter-component-help">{field.instructions}</p> : null}

      <div className="starter-component-injected-control grid gap-2 text-slate-900">{children}</div>

      {errors.length ? (
        <ul className="grid gap-1 text-sm text-red-600">
          {errors.map((error, index) => <li key={`${index}:${error}`}>{error}</li>)}
        </ul>
      ) : null}
    </div>
  );
}

export function TextField({ field, value, disabled, setValue }: FormieFieldComponentProps) {
  return (
    <input
      type="text"
      value={typeof value === 'string' ? value : ''}
      disabled={disabled}
      placeholder={typeof field.input.placeholder === 'string' ? field.input.placeholder : undefined}
      className="starter-component-control"
      onChange={(event) => setValue(event.target.value)}
    />
  );
}
