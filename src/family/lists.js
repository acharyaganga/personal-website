// What differs between the list tabs. `rows` are the data objects of one list.
import { CATEGORIES } from './schema';
import { categoryOf } from './starter';
import { LABELS, money, num, showDate, showTime, sum, today } from './format';

export const people = (d) => (typeof d.people === 'number' ? d.people : 1);
export const balance = (d) => Math.max(0, num(d.price) - num(d.paid));
export const isOverdue = (d) => !d.done && Boolean(d.due) && d.due < today();
const needsReturn = (d) => d.source !== 'buy' && d.done && !d.returned;
const toThank = (d) => Boolean(d.gift) && !d.thanked;
const countOf = (rows, test) => `${rows.filter(test).length} of ${rows.length}`;
const isDone = (d) => d.done;

const byDue = (entries) =>
  [...entries].sort((a, b) => (a.data.due || '9999').localeCompare(b.data.due || '9999'));

// A step without a time stays right after the step it was listed after.
function byTime(entries) {
  const last = {};
  return entries
    .map((entry) => {
      const day = entry.data.day ?? 'main';
      last[day] = entry.data.time || last[day] || '';
      return { entry, key: last[day] };
    })
    .sort((a, b) => a.key.localeCompare(b.key))
    .map(({ entry }) => entry);
}

export const LISTS = {
  guests: {
    label: 'Guests',
    check: 'invited',
    placeholder: 'Add a guest or family',
    empty: 'No guests yet. Add one above, or paste a whole list with one name per line.',
    defaults: { invited: false, rsvp: 'waiting', people: 1 },
    inline: 'rsvp',
    extraCheck: (d) => (d.gift ? 'thanked' : null),
    choices: { group: ["Father's side", 'Mamaghar', 'Phupu and in-laws', 'Friends', 'Neighbours', 'Work', 'Nepali community'] },
    filters: {
      All: () => true,
      'To invite': (d) => !d.invited,
      Waiting: (d) => d.invited && (d.rsvp ?? 'waiting') === 'waiting',
      Coming: (d) => d.rsvp === 'yes',
      'Not coming': (d) => d.rsvp === 'no',
      'To thank': toThank,
    },
    stats: (rows) => [
      ['Invited', countOf(rows, (d) => d.invited)],
      ['People on the list', sum(rows, people)],
      ['People coming', sum(rows.filter((d) => d.rsvp === 'yes'), people)],
    ],
    details: (d) => [people(d) !== 1 && `${people(d)} people`, d.group, d.contact, d.gift && `Gift: ${d.gift}`, d.notes],
  },
  items: {
    label: 'Items',
    check: 'done',
    placeholder: 'Add an item',
    empty: 'No items yet. Add your own, or pick from the suggestions.',
    defaults: { done: false, source: 'buy', category: 'other' },
    inline: 'source',
    extraCheck: (d) => (d.source !== 'buy' ? 'returned' : null),
    groups: CATEGORIES,
    groupOf: categoryOf,
    filters: {
      All: () => true,
      'Still needed': (d) => !d.done,
      Buy: (d) => d.source === 'buy',
      Rent: (d) => d.source === 'rent',
      Borrow: (d) => d.source === 'borrow',
      'To return': needsReturn,
    },
    stats: (rows) => [
      ['Got', countOf(rows, isDone)],
      ['Total cost', money(sum(rows, (d) => num(d.cost)))],
      ['To return', rows.filter(needsReturn).length],
    ],
    details: (d) => [
      d.quantity,
      d.from && `From ${d.from}`,
      typeof d.cost === 'number' && `Cost ${money(d.cost)}`,
      needsReturn(d) && 'To return',
      d.source !== 'buy' && d.returned && 'Returned',
      d.notes,
    ],
  },
  vendors: {
    label: 'Vendors',
    check: 'done',
    placeholder: 'Add a vendor or service',
    empty: 'No vendors yet. Add your own, or pick from the suggestions.',
    defaults: { done: false, category: 'other' },
    filters: {
      All: () => true,
      'To book': (d) => !d.done,
      Booked: isDone,
      'Balance due': (d) => balance(d) > 0,
    },
    stats: (rows) => [
      ['Booked', countOf(rows, isDone)],
      ['Agreed', money(sum(rows, (d) => num(d.price)))],
      ['Paid', money(sum(rows, (d) => num(d.paid)))],
      ['Still to pay', money(sum(rows, balance))],
    ],
    details: (d, entry) => [
      LABELS[categoryOf(entry)],
      d.contact,
      num(d.price) > 0 && `Price ${money(d.price)}`,
      balance(d) > 0 && `${money(balance(d))} left to pay${d.due ? ` by ${showDate(d.due)}` : ''}`,
      num(d.price) > 0 && balance(d) === 0 && 'Paid in full',
      d.notes,
    ],
    warn: (d) => balance(d) > 0 && Boolean(d.due) && d.due < today(),
  },
  expenses: {
    label: 'Other spending',
    check: 'done',
    placeholder: 'Add other spending',
    empty: 'Costs that are not a vendor or an item go here, such as flights or tips.',
    defaults: { done: false, category: 'other' },
    filters: { All: () => true, 'To pay': (d) => !d.done, Paid: isDone },
    stats: () => [],
    details: (d, entry) => [
      LABELS[categoryOf(entry)],
      typeof d.amount === 'number' ? money(d.amount) : 'No amount yet',
      d.notes,
    ],
  },
  tasks: {
    label: 'To do',
    check: 'done',
    placeholder: 'Add something to do',
    empty: 'Nothing to do yet. Add your own, or pick from the suggestions.',
    defaults: { done: false },
    filters: { All: () => true, Open: (d) => !d.done, Overdue: isOverdue, Done: isDone },
    stats: (rows) => [['Done', countOf(rows, isDone)], ['Overdue', rows.filter(isOverdue).length]],
    details: (d) => [d.due && `${isOverdue(d) ? 'Overdue: ' : 'By '}${showDate(d.due)}`, d.who, d.notes],
    warn: isOverdue,
    arrange: byDue,
  },
  ceremony: {
    label: 'Ceremony',
    check: 'done',
    placeholder: 'Add a step',
    empty: 'Plan the day step by step. Pick from the suggestions, then set the times with your pandit.',
    defaults: { done: false, day: 'main' },
    groups: ['before', 'main', 'after'],
    groupOf: (entry) => entry.data.day ?? 'main',
    filters: { All: () => true, 'Still to come': (d) => !d.done, 'No time set': (d) => !d.time },
    stats: (rows) => [['Steps', rows.length], ['With a time', countOf(rows, (d) => d.time)]],
    details: (d) => [d.time && showTime(d.time), d.who, d.notes],
    arrange: byTime,
  },
};

/** Planned, expected and paid money for each category. */
export function budgetByCategory(entries) {
  return CATEGORIES.map((category) => {
    const plan = entries.find((e) => e.id === `plan-${category}`);
    const inCategory = entries.filter((e) => categoryOf(e) === category);
    const total = (list, pick) => sum(inCategory.filter((e) => e.list === list), (e) => pick(e.data));
    return {
      category,
      plan,
      planned: num(plan?.data.planned),
      expected:
        total('vendors', (d) => num(d.price)) + total('items', (d) => num(d.cost)) + total('expenses', (d) => num(d.amount)),
      paid:
        total('vendors', (d) => num(d.paid)) +
        total('items', (d) => (d.done ? num(d.cost) : 0)) +
        total('expenses', (d) => (d.done ? num(d.amount) : 0)),
    };
  });
}
