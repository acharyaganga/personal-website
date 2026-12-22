import React, { useEffect, useId, useState } from 'react';
import clsx from 'clsx';
import { FaCheck, FaChevronDown, FaMoon, FaPlus, FaSun, FaTrash } from 'react-icons/fa';
import { SCHEMA, MAX_BATCH, MAX_TEXT } from './schema';
import { STARTERS } from './starter';
import useEntries, { api } from './useEntries';

const inputClass =
  'w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-base text-gray-900 placeholder-gray-500 focus:border-primary-accent focus:outline-none focus:ring-2 focus:ring-primary-accent/30 dark:border-gray-700 dark:bg-gray-900/60 dark:text-white dark:placeholder-gray-400 dark:focus:border-primary-accent-dark dark:focus:ring-primary-accent-dark/30';
const quietButton =
  'rounded-full px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700';

const OPTION_LABELS = {
  waiting: 'Waiting', yes: 'Coming', no: 'Not coming',
  buy: 'Buy', rent: 'Rent', borrow: 'Borrow',
};

const today = () => {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
};
const showDate = (iso) =>
  new Date(`${iso}T00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const sum = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0);
const people = (d) => (typeof d.people === 'number' ? d.people : 1);
const needsReturn = (d) => d.source !== 'buy' && d.done && !d.returned;
const isOverdue = (d) => !d.done && d.due && d.due < today();

// Everything that differs between the three tabs.
const TABS = {
  guests: {
    label: 'Guests',
    check: 'invited',
    placeholder: 'Add a guest or family',
    empty: 'No guests yet. Add one above, or paste a whole list with one name per line.',
    defaults: { invited: false, rsvp: 'waiting', people: 1 },
    filters: {
      All: () => true,
      'To invite': (d) => !d.invited,
      'Waiting for reply': (d) => d.invited && d.rsvp === 'waiting',
      Coming: (d) => d.rsvp === 'yes',
      'Not coming': (d) => d.rsvp === 'no',
    },
    stats: (rows) => [
      ['Invited', `${rows.filter((d) => d.invited).length} of ${rows.length}`],
      ['People on the list', sum(rows, people)],
      ['People coming', sum(rows.filter((d) => d.rsvp === 'yes'), people)],
    ],
    details: (d) => [people(d) !== 1 && `${people(d)} people`, d.group, d.contact, d.notes],
  },
  items: {
    label: 'Items',
    check: 'done',
    placeholder: 'Add an item',
    empty: 'No items yet.',
    defaults: { done: false, source: 'buy' },
    filters: {
      All: () => true,
      'Still needed': (d) => !d.done,
      Buy: (d) => d.source === 'buy',
      Rent: (d) => d.source === 'rent',
      Borrow: (d) => d.source === 'borrow',
      'To return': needsReturn,
    },
    stats: (rows) => [
      ['Got', `${rows.filter((d) => d.done).length} of ${rows.length}`],
      ['Total cost', sum(rows, (d) => d.cost || 0).toLocaleString()],
      ['To return', rows.filter(needsReturn).length],
    ],
    details: (d) => [
      d.quantity,
      d.from && `From ${d.from}`,
      typeof d.cost === 'number' && `Cost ${d.cost.toLocaleString()}`,
      needsReturn(d) && 'To return',
      d.returned && 'Returned',
      d.notes,
    ],
  },
  tasks: {
    label: 'To do',
    check: 'done',
    placeholder: 'Add something to do',
    empty: 'Nothing to do yet.',
    defaults: { done: false },
    filters: { All: () => true, Open: (d) => !d.done, Overdue: isOverdue, Done: (d) => d.done },
    stats: (rows) => [
      ['Done', `${rows.filter((d) => d.done).length} of ${rows.length}`],
      ['Overdue', rows.filter(isOverdue).length],
    ],
    details: (d) => [d.due && `${isOverdue(d) ? 'Overdue: ' : 'By '}${showDate(d.due)}`, d.who, d.notes],
    sort: (a, b) => (a.data.due || '9999').localeCompare(b.data.due || '9999'),
  },
};

function SignIn({ onDone }) {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await api('login', 'POST', { password });
      await onDone();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="surface mx-auto mt-16 max-w-sm space-y-4 p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Family only</h1>
      <div>
        <label htmlFor="family-password" className="mb-1 block text-sm font-medium">Family password</label>
        <input
          id="family-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
        />
      </div>
      <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center disabled:opacity-60">
        {busy ? 'Signing in...' : 'Sign in'}
      </button>
      <p role="alert" className="text-sm text-red-700 dark:text-red-300">{message}</p>
    </form>
  );
}

function Checkbox({ checked, onChange, label }) {
  return (
    <label className="relative flex h-11 w-11 flex-shrink-0 cursor-pointer items-center justify-center">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={label}
        className="peer sr-only"
      />
      <span
        className={clsx(
          'flex h-6 w-6 items-center justify-center rounded-md border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-accent peer-focus-visible:ring-offset-2 dark:peer-focus-visible:ring-primary-accent-dark dark:peer-focus-visible:ring-offset-gray-900',
          checked
            ? 'border-primary-accent bg-primary-accent text-white dark:border-primary-accent-dark dark:bg-primary-accent-dark dark:text-gray-900'
            : 'border-gray-400 dark:border-gray-500'
        )}
      >
        {checked && <FaCheck className="h-3 w-3" aria-hidden="true" />}
      </span>
    </label>
  );
}

function OptionSelect({ options, value, onChange, className, ...rest }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={className} {...rest}>
      {options.map((o) => <option key={o} value={o}>{OPTION_LABELS[o]}</option>)}
    </select>
  );
}

// Keeps what is being typed locally and saves when the person leaves the field.
function EditField({ name, field, value, onSave }) {
  const id = useId();
  const [draft, setDraft] = useState(null);

  if (field.type === 'select') {
    return (
      <div>
        <label htmlFor={id} className="mb-1 block text-sm font-medium">{field.label}</label>
        <OptionSelect id={id} options={field.options} value={value ?? field.options[0]} onChange={onSave} className={inputClass} />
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
    <div className={clsx((name === 'notes' || name === 'name') && 'sm:col-span-2')}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{field.label}</label>
      <input
        id={id}
        type={field.type}
        {...(field.type === 'number'
          ? { min: 0, max: 1e9, step: name === 'people' ? 1 : 'any', inputMode: name === 'people' ? 'numeric' : 'decimal' }
          : {})}
        maxLength={field.type === 'text' ? MAX_TEXT : undefined}
        value={draft ?? value ?? ''}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className={inputClass}
      />
    </div>
  );
}

function Row({ entry, tab, onUpdate, onRemove }) {
  const [open, setOpen] = useState(false);
  const { id, list, data } = entry;
  const fields = SCHEMA[list];
  const checked = Boolean(data[tab.check]);
  const details = tab.details(data).filter(Boolean);
  const inline = list === 'guests' ? 'rsvp' : list === 'items' ? 'source' : null;
  const save = (key) => (value) => onUpdate(id, { [key]: value });

  return (
    <li className="surface p-2 sm:px-3">
      <div className="flex items-center gap-1">
        <Checkbox checked={checked} onChange={save(tab.check)} label={`${fields[tab.check].label}: ${data.name}`} />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className={clsx('block break-words font-medium', checked ? 'text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white', checked && list !== 'guests' && 'line-through')}>
              {data.name}
            </span>
            {details.length > 0 && (
              <span className={clsx('block break-words text-sm', list === 'tasks' && isOverdue(data) ? 'text-red-700 dark:text-red-300' : 'text-gray-600 dark:text-gray-400')}>
                {details.join(', ')}
              </span>
            )}
          </span>
          <FaChevronDown className={clsx('h-3 w-3 flex-shrink-0 text-gray-500 transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </button>
        {inline && (
          <OptionSelect
            options={fields[inline].options}
            value={data[inline] ?? fields[inline].options[0]}
            onChange={save(inline)}
            aria-label={`${fields[inline].label}: ${data.name}`}
            className="h-10 max-w-[7.5rem] flex-shrink-0 rounded-lg bg-gray-100 px-2 text-sm text-gray-800 dark:bg-gray-700 dark:text-gray-100 sm:max-w-none"
          />
        )}
      </div>

      {open && (
        <div className="grid gap-3 px-2 pb-3 pt-2 sm:grid-cols-2">
          {Object.entries(fields)
            .filter(([key, f]) => f.type !== 'bool' && key !== inline)
            .map(([key, f]) => <EditField key={key} name={key} field={f} value={data[key]} onSave={save(key)} />)}
          <div className="flex items-center justify-between sm:col-span-2">
            {list === 'items' && data.source !== 'buy' ? (
              <span className="flex items-center">
                <Checkbox checked={Boolean(data.returned)} onChange={save('returned')} label={`Returned: ${data.name}`} />
                <span aria-hidden="true">Returned</span>
              </span>
            ) : <span />}
            <button
              type="button"
              onClick={() => window.confirm(`Delete "${data.name}" for everyone?`) && onRemove(id)}
              className={clsx(quietButton, 'inline-flex items-center gap-2 text-red-700 dark:text-red-300')}
            >
              <FaTrash className="h-3 w-3" aria-hidden="true" /> Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function ListView({ list, entries, onAdd, onUpdate, onRemove, onError }) {
  const tab = TABS[list];
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');

  const query = search.trim().toLowerCase();
  const shown = entries.filter(
    ({ data }) =>
      tab.filters[filter](data) &&
      (!query || Object.values(data).some((v) => typeof v === 'string' && v.toLowerCase().includes(query)))
  );
  if (tab.sort) shown.sort(tab.sort);

  const addNames = (names) => {
    const clean = names.map((n) => n.trim().slice(0, MAX_TEXT)).filter(Boolean);
    if (!clean.length) return;
    if (clean.length > MAX_BATCH) {
      onError(`Paste up to ${MAX_BATCH} lines at a time.`);
      return;
    }
    // New entries must be visible, whatever was filtered before.
    setFilter('All');
    setSearch('');
    setName('');
    onAdd(clean.map((n) => ({ id: crypto.randomUUID(), list, data: { ...tab.defaults, name: n } })));
  };

  const onPaste = (event) => {
    const lines = event.clipboardData.getData('text').split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) return;
    event.preventDefault();
    addNames(lines);
  };

  return (
    <>
      <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
        {tab.stats(entries.map((e) => e.data)).map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-gray-600 dark:text-gray-400">{label}</dt>
            <dd className="text-xl font-semibold text-gray-900 dark:text-white">{value}</dd>
          </div>
        ))}
      </dl>

      <form
        onSubmit={(e) => { e.preventDefault(); addNames([name]); }}
        className="mt-6 flex gap-2"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onPaste={onPaste}
          maxLength={MAX_TEXT}
          placeholder={tab.placeholder}
          aria-label={tab.placeholder}
          className={inputClass}
        />
        <button type="submit" className="btn btn-primary flex-shrink-0 !px-5 !py-2.5">
          <FaPlus className="h-3 w-3" aria-hidden="true" /> Add
        </button>
      </form>

      {entries.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {Object.keys(tab.filters).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={clsx(
                'rounded-full px-3.5 py-2 text-sm font-medium',
                filter === f
                  ? 'bg-primary-accent text-white dark:bg-primary-accent-dark dark:text-gray-900'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600'
              )}
            >
              {f}
            </button>
          ))}
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search"
            aria-label={`Search ${tab.label}`}
            className={clsx(inputClass, 'sm:ml-auto sm:!w-48')}
          />
        </div>
      )}

      {entries.length === 0 ? (
        <div className="surface mt-4 p-6 text-center">
          <p>{tab.empty}</p>
          {STARTERS[list] && (
            <>
              <button type="button" onClick={() => onAdd(STARTERS[list])} className="btn btn-secondary mt-4">
                Add a starter list
              </button>
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                Common Upanayanam suggestions. Customs differ, so check them with your priest.
              </p>
            </>
          )}
        </div>
      ) : (
        <ul className="mt-4 space-y-2">
          {shown.map((e) => <Row key={e.id} entry={e} tab={tab} onUpdate={onUpdate} onRemove={onRemove} />)}
          {shown.length === 0 && <li className="py-6 text-center">Nothing matches.</li>}
        </ul>
      )}
    </>
  );
}

export default function FamilyPage({ toggleTheme }) {
  const { status, entries, error, setError, refresh, add, update, remove, signOut } = useEntries();
  const [active, setActive] = useState('guests');

  useEffect(() => {
    const title = document.title;
    document.title = 'Family planner';
    return () => { document.title = title; };
  }, []);

  return (
    <main id="main" className="shell min-h-screen max-w-3xl py-6 sm:py-10">
      {status === 'loading' && <p className="mt-16 text-center">Loading...</p>}

      {status === 'signedOut' && <SignIn onDone={refresh} />}

      {status === 'error' && (
        <div className="surface mx-auto mt-16 max-w-sm p-6 text-center">
          <p role="alert">{error}</p>
          <button type="button" onClick={refresh} className="btn btn-secondary mt-4">Try again</button>
        </div>
      )}

      {status === 'ready' && (
        <>
          <header className="flex items-center justify-between gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">Upanayanam planner</h1>
            <div className="flex flex-shrink-0 items-center">
              <button type="button" onClick={toggleTheme} aria-label="Switch theme" className={quietButton}>
                <FaMoon className="h-4 w-4 dark:hidden" aria-hidden="true" />
                <FaSun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
              </button>
              <button type="button" onClick={signOut} className={quietButton}>Sign out</button>
            </div>
          </header>

          <nav aria-label="Lists" className="mt-6 grid grid-cols-3 gap-1 rounded-2xl bg-gray-200 p-1 dark:bg-gray-800">
            {Object.entries(TABS).map(([key, { label }]) => (
              <button
                key={key}
                type="button"
                aria-current={active === key ? 'page' : undefined}
                onClick={() => setActive(key)}
                className={clsx(
                  'rounded-xl py-2.5 font-semibold',
                  active === key
                    ? 'bg-white text-primary-accent dark:bg-gray-700 dark:text-primary-accent-dark'
                    : 'text-gray-700 dark:text-gray-300'
                )}
              >
                {label}
              </button>
            ))}
          </nav>

          {error && (
            <div role="alert" className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-red-100 px-4 py-2 text-red-900 dark:bg-red-900/40 dark:text-red-100">
              <p>{error}</p>
              <button type="button" onClick={() => setError('')} className="py-2 text-sm font-semibold underline">Dismiss</button>
            </div>
          )}

          <ListView
            key={active}
            list={active}
            entries={entries.filter((e) => e.list === active)}
            onAdd={add}
            onUpdate={update}
            onRemove={remove}
            onError={setError}
          />
        </>
      )}
    </main>
  );
}
