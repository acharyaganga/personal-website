import React from 'react';
import { SCHEMA } from './schema';
import { LISTS, balance, budgetByCategory, isOverdue, people } from './lists';
import { money, showDate, sum } from './format';
import { Bar, Checkbox, EditField } from './ui';

export default function Home({ entries, event, onAdd, onUpdate, onOpen }) {
  const rows = (list) => entries.filter((e) => e.list === list).map((e) => e.data);
  const budget = budgetByCategory(entries);
  const planned = sum(budget, (r) => r.planned);
  const expected = sum(budget, (r) => r.expected);

  const progress = (list, verb) => {
    const all = rows(list);
    const done = all.filter((d) => d[LISTS[list].check]).length;
    return { id: list, label: LISTS[list].label, value: `${done} of ${all.length}`, note: verb, now: done, max: all.length };
  };
  const coming = sum(rows('guests').filter((d) => d.rsvp === 'yes'), people);
  const cards = [
    progress('guests', `invited, ${coming} ${coming === 1 ? 'person' : 'people'} coming`),
    progress('items', 'ready'),
    progress('vendors', 'booked'),
    { id: 'budget', label: 'Budget', value: money(expected), note: planned ? `expected of ${money(planned)} planned` : 'expected, no budget set yet', now: expected, max: planned, over: planned > 0 && expected > planned },
  ];

  const next = LISTS.tasks.arrange(entries.filter((e) => e.list === 'tasks' && !e.data.done)).slice(0, 5);
  const owed = LISTS.tasks.arrange(entries.filter((e) => e.list === 'vendors' && balance(e.data) > 0)).slice(0, 5);

  const saveEvent = (key) => (value) =>
    event
      ? onUpdate('event', { [key]: value })
      : onAdd([{ id: 'event', list: 'event', data: { name: 'Bratabandha', [key]: value } }]);

  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {cards.map((c) => (
          <button key={c.id} type="button" onClick={() => onOpen(c.id)} className="fam-card p-4 text-left hover:border-[var(--accent)]">
            <span className="fam-muted block text-sm font-medium">{c.label}</span>
            <span className="mb-3 mt-0.5 block"><span className="text-2xl font-semibold">{c.value}</span> <span className="fam-muted text-sm">{c.note}</span></span>
            <Bar value={c.now} max={c.max} over={c.over} />
          </button>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="fam-heading">Next to do</h2>
        {next.length ? (
          <ul className="fam-card mt-2 divide-y divide-[var(--line)] px-2">
            {next.map((e) => (
              <li key={e.id} className="flex items-center gap-1 py-1.5">
                <Checkbox checked={false} onChange={() => onUpdate(e.id, { done: true })} label={`Done: ${e.data.name}`} />
                <span className="min-w-0 flex-1 break-words">
                  <span className="block font-medium">{e.data.name}</span>
                  <span className={`text-sm ${isOverdue(e.data) ? 'fam-warn' : 'fam-muted'}`}>{LISTS.tasks.details(e.data).filter(Boolean).join(', ')}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="fam-muted mt-2">Nothing open. <button type="button" onClick={() => onOpen('tasks')} className="underline">Go to the to-do list</button></p>
        )}
      </section>

      {owed.length > 0 && (
        <section className="mt-8">
          <h2 className="fam-heading">Still to pay</h2>
          <ul className="fam-card mt-2 divide-y divide-[var(--line)] px-4">
            {owed.map((e) => (
              <li key={e.id} className="flex justify-between gap-4 py-3">
                <span className="min-w-0 break-words font-medium">{e.data.name}</span>
                <span className={`flex-shrink-0 text-right ${LISTS.vendors.warn(e.data) ? 'fam-warn' : ''}`}>
                  {money(balance(e.data))}{e.data.due && <span className="block text-sm">by {showDate(e.data.due)}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="fam-heading">Event details</h2>
        <div className="fam-card mt-2 grid gap-3 p-4 sm:grid-cols-2">
          <EditField name="name" field={SCHEMA.event.name} value={event?.name ?? 'Bratabandha'} onSave={saveEvent('name')} className="sm:col-span-2" />
          <EditField name="date" field={SCHEMA.event.date} value={event?.date} onSave={saveEvent('date')} />
          <EditField name="venue" field={SCHEMA.event.venue} value={event?.venue} onSave={saveEvent('venue')} />
        </div>
      </section>
    </>
  );
}
