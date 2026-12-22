import React from 'react';
import { SCHEMA } from './schema';
import { budgetByCategory } from './lists';
import { LABELS, money, sum } from './format';
import { Bar, EditField } from './ui';
import ListView from './ListView';

export default function Budget({ entries, onAdd, onUpdate, ...rest }) {
  const rows = budgetByCategory(entries);
  const planned = sum(rows, (r) => r.planned);
  const expected = sum(rows, (r) => r.expected);
  const paid = sum(rows, (r) => r.paid);
  const left = planned - expected;

  const savePlan = ({ category, plan }) => (value) =>
    plan
      ? onUpdate(plan.id, { planned: value })
      : onAdd([{ id: `plan-${category}`, list: 'plans', data: { name: LABELS[category], planned: value } }]);

  return (
    <>
      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
        {[
          ['Planned', money(planned)],
          ['Expected', money(expected)],
          ['Paid so far', money(paid)],
          left < 0 ? ['Over budget', money(-left)] : ['Left in budget', money(left)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="fam-muted text-sm">{label}</dt>
            <dd className={`text-xl font-semibold ${label === 'Over budget' && planned > 0 ? 'fam-warn' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="fam-muted mt-4 text-sm">
        Expected adds up vendor prices, item costs and the other spending below, so enter each cost in one place only.
      </p>

      <ul className="fam-card mt-4 divide-y divide-[var(--line)] px-4">
        {rows.map((row) => {
          const over = row.planned > 0 && row.expected > row.planned;
          return (
            <li key={row.category} className="flex items-center gap-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{LABELS[row.category]}</p>
                <p className={`mb-1.5 text-sm ${over ? 'fam-warn' : 'fam-muted'}`}>
                  {money(row.expected)} expected, {money(row.paid)} paid{over && `, ${money(row.expected - row.planned)} over`}
                </p>
                <Bar value={row.expected} max={row.planned} over={over} />
              </div>
              <EditField
                name="planned"
                field={{ ...SCHEMA.plans.planned, label: `Planned for ${LABELS[row.category]}` }}
                value={row.plan?.data.planned}
                onSave={savePlan(row)}
                hideLabel
                className="w-28 flex-shrink-0 text-right"
              />
            </li>
          );
        })}
      </ul>
      <p className="fam-muted mt-2 text-right text-sm">Type your planned amount in the boxes.</p>

      <h2 className="fam-heading mt-8">Other spending</h2>
      <ListView list="expenses" entries={entries.filter((e) => e.list === 'expenses')} onAdd={onAdd} onUpdate={onUpdate} {...rest} />
    </>
  );
}
