import React, { useId, useState } from 'react';
import clsx from 'clsx';
import { FaCheck } from 'react-icons/fa';
import { MAX_TEXT } from './schema';
import { LABELS } from './format';

export function Checkbox({ checked, onChange, label }) {
  return (
    <label className="relative flex h-11 w-11 flex-shrink-0 cursor-pointer items-center justify-center">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} className="sr-only" />
      <span className="fam-check">{checked && <FaCheck className="h-3 w-3" aria-hidden="true" />}</span>
    </label>
  );
}

export function OptionSelect({ options, onChange, ...rest }) {
  return (
    <select onChange={(e) => onChange(e.target.value)} {...rest}>
      {options.map((o) => <option key={o} value={o}>{LABELS[o]}</option>)}
    </select>
  );
}

export function Bar({ value, max, over }) {
  const width = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return <div className="fam-bar" aria-hidden="true"><span className={clsx(over && 'is-over')} style={{ width: `${width}%` }} /></div>;
}

// Keeps what is being typed locally and saves when the person leaves the field.
export function EditField({ name, field, value, onSave, choices, className, hideLabel }) {
  const id = useId();
  const [draft, setDraft] = useState(null);
  const label = <label htmlFor={id} className={hideLabel ? 'sr-only' : 'mb-1 block text-sm font-medium'}>{field.label}</label>;

  if (field.type === 'select') {
    return (
      <div className={className}>
        {label}
        <OptionSelect id={id} options={field.options} value={value ?? field.options[0]} onChange={onSave} className="fam-input" />
      </div>
    );
  }

  const save = (event) => {
    if (draft === null) return;
    setDraft(null);
    if (!event.target.validity.valid) return;
    let next = field.type === 'text' ? draft.trim() : draft;
    if (field.type === 'number' && next !== '') next = Number(next);
    if (name === 'name' && !next) return;
    if (next !== (value ?? '')) onSave(next);
  };

  return (
    <div className={className}>
      {label}
      <input
        id={id}
        type={field.type}
        {...(field.type === 'number'
          ? { min: 0, max: 1e9, step: name === 'people' ? 1 : 'any', inputMode: name === 'people' ? 'numeric' : 'decimal' }
          : {})}
        maxLength={field.type === 'text' ? MAX_TEXT : undefined}
        list={choices ? `${id}-choices` : undefined}
        value={draft ?? value ?? ''}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className="fam-input"
      />
      {choices && <datalist id={`${id}-choices`}>{choices.map((c) => <option key={c} value={c} />)}</datalist>}
    </div>
  );
}
