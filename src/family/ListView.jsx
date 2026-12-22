import React, { useState } from 'react';
import clsx from 'clsx';
import { FaChevronDown, FaPlus, FaTrash } from 'react-icons/fa';
import { SCHEMA, MAX_BATCH, MAX_TEXT } from './schema';
import { LISTS } from './lists';
import { categoryOf, suggestionsFor } from './starter';
import { LABELS } from './format';
import { Checkbox, EditField, OptionSelect } from './ui';

function Row({ entry, onUpdate, onRemove }) {
  const [open, setOpen] = useState(false);
  const { id, list, data } = entry;
  const tab = LISTS[list];
  const fields = SCHEMA[list];
  const checked = Boolean(data[tab.check]);
  const details = tab.details(data, entry).filter(Boolean);
  const extra = tab.extraCheck?.(data);
  const { inline } = tab;
  const save = (key) => (value) => onUpdate(id, { [key]: value });

  return (
    <li className="fam-card p-1.5 sm:px-2.5">
      <div className="flex items-center gap-1">
        <Checkbox checked={checked} onChange={save(tab.check)} label={`${fields[tab.check].label}: ${data.name}`} />
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 py-1.5 pr-2 text-left">
          <span className="min-w-0 flex-1">
            <span className={clsx('block break-words font-medium', checked && 'fam-muted', checked && ['items', 'tasks', 'ceremony'].includes(list) && 'line-through')}>
              {data.name}
            </span>
            {details.length > 0 && (
              <span className={clsx('block break-words text-sm', tab.warn?.(data) ? 'fam-warn' : 'fam-muted')}>{details.join(', ')}</span>
            )}
          </span>
          <FaChevronDown className={clsx('fam-muted h-3 w-3 flex-shrink-0 transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </button>
        {inline && (
          <OptionSelect
            options={fields[inline].options}
            value={data[inline] ?? fields[inline].options[0]}
            onChange={save(inline)}
            aria-label={`${fields[inline].label}: ${data.name}`}
            className="fam-select flex-shrink-0"
          />
        )}
      </div>

      {open && (
        <div className="grid gap-3 px-2 pb-2 pt-2 sm:grid-cols-2">
          {Object.entries(fields)
            .filter(([key, f]) => f.type !== 'bool' && key !== inline)
            .map(([key, f]) => (
              <EditField
                key={key}
                name={key}
                field={f}
                value={key === 'category' ? categoryOf(entry) : data[key]}
                onSave={save(key)}
                choices={tab.choices?.[key]}
                className={clsx((key === 'notes' || key === 'name') && 'sm:col-span-2')}
              />
            ))}
          <div className="flex items-center justify-between sm:col-span-2">
            {extra ? (
              <span className="flex items-center">
                <Checkbox checked={Boolean(data[extra])} onChange={save(extra)} label={`${fields[extra].label}: ${data.name}`} />
                <span aria-hidden="true">{fields[extra].label}</span>
              </span>
            ) : <span />}
            <button
              type="button"
              onClick={() => window.confirm(`Delete "${data.name}" for everyone?`) && onRemove(id)}
              className="fam-btn-plain fam-warn inline-flex items-center gap-2"
            >
              <FaTrash className="h-3 w-3" aria-hidden="true" /> Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function Suggestions({ missing, startOpen, onAdd }) {
  const [open, setOpen] = useState(startOpen);
  if (!missing.length) return null;
  return (
    <section className="fam-card mt-4 p-2" aria-label="Suggestions">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-[44px] w-full items-center justify-between px-2 text-left font-semibold">
        Bratabandha suggestions ({missing.length})
        <FaChevronDown className={clsx('fam-muted h-3 w-3 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <div className="px-2 pb-2">
          <p className="fam-muted text-sm">Tap what you need. Customs differ between families, so check with your pandit.</p>
          <ul className="mt-3 flex max-h-72 flex-wrap gap-2 overflow-y-auto">
            {missing.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => onAdd([s])} className="fam-pill inline-flex items-center gap-2 py-2 text-left">
                  <FaPlus className="h-2.5 w-2.5 flex-shrink-0" aria-hidden="true" /> {s.data.name}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => { onAdd(missing); setOpen(false); }} className="fam-btn mt-4">Add all {missing.length}</button>
        </div>
      )}
    </section>
  );
}

export default function ListView({ list, entries, eventDate, onAdd, onUpdate, onRemove, onError }) {
  const tab = LISTS[list];
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');

  const query = search.trim().toLowerCase();
  const arranged = tab.arrange ? tab.arrange(entries) : entries;
  const shown = arranged.filter(
    ({ data }) =>
      tab.filters[filter](data) &&
      (!query || Object.values(data).some((v) => typeof v === 'string' && v.toLowerCase().includes(query)))
  );
  const groups = (tab.groups ?? [null])
    .map((key) => ({ key, rows: key ? shown.filter((e) => tab.groupOf(e) === key) : shown }))
    .filter((g) => g.rows.length);

  const missing = suggestionsFor(list, eventDate).filter(
    (s) => !entries.some((e) => e.id === s.id || e.data.name.toLowerCase() === s.data.name.toLowerCase())
  );
  const stats = tab.stats(entries.map((e) => e.data));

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
      {stats.length > 0 && (
        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt className="fam-muted text-sm">{label}</dt>
              <dd className="text-xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <form onSubmit={(e) => { e.preventDefault(); addNames([name]); }} className="mt-5 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onPaste={onPaste}
          maxLength={MAX_TEXT}
          placeholder={tab.placeholder}
          aria-label={tab.placeholder}
          className="fam-input"
        />
        <button type="submit" className="fam-btn flex-shrink-0"><FaPlus className="h-3 w-3" aria-hidden="true" /> Add</button>
      </form>

      <Suggestions missing={missing} startOpen={entries.length === 0} onAdd={onAdd} />

      {entries.length === 0 ? (
        <p className="fam-muted py-8 text-center">{tab.empty}</p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {Object.keys(tab.filters).map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className="fam-pill">{f}</button>
            ))}
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              aria-label={`Search ${tab.label}`}
              className="fam-input sm:ml-auto sm:!w-44"
            />
          </div>
          {groups.map(({ key, rows }) => (
            <section key={key ?? 'all'} className="mt-5">
              {key && <h2 className="fam-heading mb-2">{LABELS[key]} <span className="fam-muted text-sm font-normal">({rows.length})</span></h2>}
              <ul className="space-y-2">
                {rows.map((e) => <Row key={e.id} entry={e} onUpdate={onUpdate} onRemove={onRemove} />)}
              </ul>
            </section>
          ))}
          {shown.length === 0 && <p className="fam-muted py-8 text-center">Nothing matches.</p>}
        </>
      )}
    </>
  );
}
