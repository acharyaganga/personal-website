// Suggested first entries, added only when someone presses "Add a starter list".
// Customs differ by family and region: the priest's own list comes first.
const items = [
  ['Yajnopavita (sacred threads)', 'buy', 'Ask priest'],
  ['Danda (staff, usually palasha wood)', 'buy', '1 per son'],
  ['Mekhala (munja grass girdle)', 'buy', '1 per son'],
  ['Dhoti and uttariya for the boys', 'buy', '2 sets per son'],
  ['Kaupina', 'buy', '1 per son'],
  ['Clothes for parents and grandparents', 'buy', ''],
  ['Turmeric, kumkum and sandalwood paste', 'buy', ''],
  ['Akshata (unbroken rice)', 'buy', ''],
  ['Ghee, samidha and other homa materials', 'buy', ''],
  ['Darbha (kusha) grass', 'buy', ''],
  ['Coconuts, betel leaves and areca nuts', 'buy', ''],
  ['Fruit and sweets for offerings', 'buy', ''],
  ['Flowers and garlands', 'buy', ''],
  ['Mango leaves or toran for the entrance', 'buy', ''],
  ['Incense, camphor, wicks and lamp oil', 'buy', ''],
  ['Rice and coins for bhiksha', 'buy', ''],
  ['Dakshina envelopes for the priests', 'buy', ''],
  ['Return gifts for guests', 'buy', ''],
  ['Plates, cups, napkins and serving spoons', 'buy', ''],
  ['Homa kunda', 'rent', '1'],
  ['Mandap and stage decoration', 'rent', ''],
  ['Tables, chairs and floor mats', 'rent', ''],
  ['Sound system and microphone', 'rent', ''],
  ['Serving dishes and food warmers', 'rent', ''],
  ['Brass lamps, kalasha and puja plates', 'borrow', ''],
  ['Bhiksha bowls', 'borrow', '1 per son'],
  ['Low wooden seats (peetha)', 'borrow', ''],
  ['Coolers for water and drinks', 'borrow', ''],
];

const tasks = [
  ['Fix the date and muhurta with the priest', '2027-01-10'],
  ['Set a budget', '2027-01-10'],
  ['Book the venue', '2027-01-20'],
  ['Ask the priest for the puja materials list', '2027-01-31'],
  ['Finish the guest list', '2027-02-15'],
  ['Tell guests who need to travel to save the date', '2027-02-20'],
  ['Book the caterer', '2027-02-28'],
  ['Book photographer and music', '2027-03-15'],
  ['Order special items and clothes that ship from far away', '2027-03-15'],
  ['Have the boys start learning Sandhyavandana and the Gayatri mantra', '2027-03-15'],
  ['Send invitations', '2027-04-10'],
  ['Arrange places to stay and airport pickups', '2027-04-30'],
  ['Confirm replies and give the caterer a head count', '2027-05-15'],
  ['Collect rented and borrowed things', '2027-05-28'],
  ['Return rented and borrowed things', '2027-07-05'],
  ['Send thank-you messages', '2027-07-15'],
];

export const STARTERS = {
  items: items.map(([name, source, quantity], i) => ({
    id: `starter-items-${i}`,
    list: 'items',
    data: { name, source, quantity, done: false },
  })),
  tasks: tasks.map(([name, due], i) => ({
    id: `starter-tasks-${i}`,
    list: 'tasks',
    data: { name, due, done: false },
  })),
};
