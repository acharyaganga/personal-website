// Shared by the page and by functions/api/family, so both agree on what an entry looks like.
// No personal data belongs in this file: the repository is public.
const CATEGORY = {
  type: 'select',
  label: 'Category',
  options: ['puja', 'clothes', 'food', 'venue', 'decor', 'media', 'gifts', 'travel', 'other'],
};
export const CATEGORIES = CATEGORY.options;

export const SCHEMA = {
  // One row with the id "event".
  event: {
    name: { type: 'text', label: 'Title' },
    date: { type: 'date', label: 'Date' },
    venue: { type: 'text', label: 'Place' },
  },
  guests: {
    name: { type: 'text', label: 'Name' },
    invited: { type: 'bool', label: 'Invited' },
    rsvp: { type: 'select', label: 'Reply', options: ['waiting', 'yes', 'no'] },
    people: { type: 'number', label: 'How many people' },
    group: { type: 'text', label: 'Group' },
    contact: { type: 'text', label: 'Phone, email or address' },
    gift: { type: 'text', label: 'Gift received' },
    notes: { type: 'text', label: 'Notes (food needs, travel, stay...)' },
    thanked: { type: 'bool', label: 'Thanked' },
  },
  items: {
    name: { type: 'text', label: 'Item' },
    done: { type: 'bool', label: 'Got it' },
    source: { type: 'select', label: 'How', options: ['buy', 'rent', 'borrow'] },
    category: CATEGORY,
    quantity: { type: 'text', label: 'Quantity' },
    cost: { type: 'number', label: 'Total cost' },
    from: { type: 'text', label: 'Shop, or who it comes from' },
    returned: { type: 'bool', label: 'Returned' },
    notes: { type: 'text', label: 'Notes' },
  },
  vendors: {
    name: { type: 'text', label: 'Vendor or service' },
    done: { type: 'bool', label: 'Booked' },
    category: CATEGORY,
    contact: { type: 'text', label: 'Contact person and phone' },
    price: { type: 'number', label: 'Agreed price' },
    paid: { type: 'number', label: 'Paid so far' },
    due: { type: 'date', label: 'Balance due by' },
    notes: { type: 'text', label: 'Notes' },
  },
  // One row per category, with the id "plan-<category>".
  plans: {
    name: { type: 'text', label: 'Category' },
    planned: { type: 'number', label: 'Planned' },
  },
  expenses: {
    name: { type: 'text', label: 'What it was for' },
    done: { type: 'bool', label: 'Paid' },
    category: CATEGORY,
    amount: { type: 'number', label: 'Amount' },
    notes: { type: 'text', label: 'Notes' },
  },
  tasks: {
    name: { type: 'text', label: 'To do' },
    done: { type: 'bool', label: 'Done' },
    due: { type: 'date', label: 'Due' },
    who: { type: 'text', label: 'Who is doing it' },
    notes: { type: 'text', label: 'Notes' },
  },
  ceremony: {
    name: { type: 'text', label: 'Step' },
    done: { type: 'bool', label: 'Done' },
    day: { type: 'select', label: 'Day', options: ['before', 'main', 'after'] },
    time: { type: 'time', label: 'Time' },
    who: { type: 'text', label: 'Who takes part' },
    notes: { type: 'text', label: 'Notes' },
  },
};

export const MAX_TEXT = 500;
export const MAX_BATCH = 200;

const validators = {
  text: (v) => typeof v === 'string' && v.length <= MAX_TEXT,
  bool: (v) => typeof v === 'boolean',
  number: (v) => v === '' || (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1e9),
  date: (v) => v === '' || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)),
  time: (v) => v === '' || (typeof v === 'string' && /^\d{2}:\d{2}$/.test(v)),
};

/** True when every field in `data` is known for this list and has a valid value. */
export function isValidData(list, data) {
  if (!Object.hasOwn(SCHEMA, list) || !data || typeof data !== 'object' || Array.isArray(data)) return false;
  if ('name' in data && (typeof data.name !== 'string' || !data.name.trim())) return false;
  return Object.entries(data).every(([key, value]) => {
    if (!Object.hasOwn(SCHEMA[list], key)) return false;
    const field = SCHEMA[list][key];
    return field.type === 'select' ? field.options.includes(value) : validators[field.type](value);
  });
}
