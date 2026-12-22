const pad = (n) => String(n).padStart(2, '0');
const toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const today = () => toIso(new Date());

export function addDays(iso, days) {
  const d = new Date(`${iso}T12:00`);
  d.setDate(d.getDate() + days);
  return toIso(d);
}

export const daysUntil = (iso) => Math.round((Date.parse(iso) - Date.parse(today())) / 86400000);

export const showDate = (iso, options = { month: 'short', day: 'numeric', year: 'numeric' }) =>
  new Date(`${iso}T12:00`).toLocaleDateString(undefined, options);

export const showTime = (time) =>
  new Date(`2000-01-01T${time}`).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export const money = (n) =>
  n.toLocaleString(undefined, { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export const num = (v) => (typeof v === 'number' ? v : 0);
export const sum = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0);

export const LABELS = {
  waiting: 'Waiting', yes: 'Coming', no: 'Not coming',
  buy: 'Buy', rent: 'Rent', borrow: 'Borrow',
  puja: 'Puja', clothes: 'Clothes and looks', food: 'Food', venue: 'Venue', decor: 'Decoration',
  media: 'Photos and music', gifts: 'Gifts', travel: 'Travel and stay', other: 'Other',
  before: 'Before the day', main: 'Main day', after: 'Afterwards',
};
