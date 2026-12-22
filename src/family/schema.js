// Shared by the page and by functions/api/family, so both agree on what an entry looks like.
// No personal data belongs in this file: the repository is public.
export const SCHEMA = {
  guests: {
    name: { type: 'text', label: 'Name' },
    invited: { type: 'bool', label: 'Invited' },
    rsvp: { type: 'select', label: 'Reply', options: ['waiting', 'yes', 'no'] },
    people: { type: 'number', label: 'How many people' },
    group: { type: 'text', label: 'Group (side of family, friends...)' },
    contact: { type: 'text', label: 'Phone, email or address' },
    notes: { type: 'text', label: 'Notes (food needs, travel, stay...)' },
  },
  items: {
    name: { type: 'text', label: 'Item' },
    done: { type: 'bool', label: 'Got it' },
    source: { type: 'select', label: 'How', options: ['buy', 'rent', 'borrow'] },
    quantity: { type: 'text', label: 'Quantity' },
    cost: { type: 'number', label: 'Total cost' },
    from: { type: 'text', label: 'Shop, or who it comes from' },
    returned: { type: 'bool', label: 'Returned' },
    notes: { type: 'text', label: 'Notes' },
  },
  tasks: {
    name: { type: 'text', label: 'To do' },
    done: { type: 'bool', label: 'Done' },
    due: { type: 'date', label: 'Due' },
    who: { type: 'text', label: 'Who is doing it' },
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
