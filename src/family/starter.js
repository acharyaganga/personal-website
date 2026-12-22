// Suggestions for a Nepali Bratabandha. Nothing is added until someone picks it.
// Customs differ by family, thar and region: the pandit's own list comes first.
//
// The ids are stored with the entries people add, so never reuse or renumber them.
// Numbers match the first version of this list, where some may already be in use.
import { addDays, today } from './format';

const items = [
  // Puja samagri
  [0, 'Janai (sacred threads)', 'buy', 'puja', 'Ask the pandit how many'],
  [1, 'Palash ko danda (staff)', 'buy', 'puja', '1 per son'],
  [2, 'Mekhala (munja or babiyo grass belt)', 'buy', 'puja', '1 per son'],
  ['mrigacharma', 'Mriga-charma, or the cloth the pandit accepts instead', 'borrow', 'puja', 'Ask the pandit'],
  ['jholi', 'Jholi (bag for bhiksha)', 'buy', 'puja', '1 per son'],
  ['kharau', 'Kharau (wooden sandals)', 'buy', 'puja', '1 pair per son'],
  ['umbrella', 'Umbrella for each boy', 'buy', 'puja', '1 per son'],
  [6, 'Abir, kesari, besar and chandan', 'buy', 'puja', ''],
  [7, 'Achheta (unbroken rice)', 'buy', 'puja', ''],
  [8, 'Ghiu, samidha and charu for the hom', 'buy', 'puja', ''],
  ['tiljau', 'Til, jau and saptadhanya', 'buy', 'puja', ''],
  [9, 'Kush and dubo', 'buy', 'puja', ''],
  ['panchamrit', 'Panchamrit: milk, dahi, ghiu, honey and sugar', 'buy', 'puja', ''],
  ['panchagavya', 'Panchagavya', 'buy', 'puja', 'Ask the pandit'],
  [10, 'Nariwal, supari and paan', 'buy', 'puja', ''],
  ['belpatra', 'Bel patra and tulsi', 'buy', 'puja', ''],
  [11, 'Fruit and sweets for the puja', 'buy', 'puja', ''],
  ['tapari', 'Tapari and duna (leaf plates and bowls)', 'buy', 'puja', ''],
  [14, 'Dhup, kapur, batti and oil', 'buy', 'puja', ''],
  ['daura-firewood', 'Dry firewood for the hom', 'buy', 'puja', ''],
  [15, 'Rice, fruit and coins for bhiksha', 'buy', 'puja', ''],
  [19, 'Hom kunda', 'rent', 'puja', '1'],
  [24, 'Kalash, panas, diyo and puja thali', 'borrow', 'puja', ''],
  ['copper', 'Copper panchapatra, achamani, lota and amkhora', 'borrow', 'puja', ''],
  [25, 'Bhiksha bowls', 'borrow', 'puja', '1 per son'],
  [26, 'Pirka and asan (low seats and mats)', 'borrow', 'puja', ''],
  // Clothes
  [3, 'Pahelo (yellow) dhoti and shawl for the boys', 'buy', 'clothes', '2 sets per son'],
  [4, 'Kaupin (langauti)', 'buy', 'clothes', '1 per son'],
  ['daura-suruwal', 'Daura suruwal and coat for the boys', 'buy', 'clothes', '1 set per son'],
  ['dhaka-topi', 'Dhaka topi for the boys and family', 'buy', 'clothes', ''],
  ['shoes', 'New shoes for the boys', 'buy', 'clothes', '1 pair per son'],
  [5, 'Clothes for parents and grandparents', 'buy', 'clothes', ''],
  ['chhewar', 'New razor, scissors, towels and a plate for the hair', 'buy', 'clothes', ''],
  // Food
  ['selroti', 'Sel roti and masala sweets', 'buy', 'food', ''],
  ['dahi-tika', 'Dahi and rice for tika', 'buy', 'food', ''],
  [18, 'Plates, cups, napkins and serving spoons', 'buy', 'food', ''],
  ['drinks', 'Tea, water and soft drinks', 'buy', 'food', ''],
  [23, 'Serving dishes and food warmers', 'rent', 'food', ''],
  [27, 'Coolers for water and drinks', 'borrow', 'food', ''],
  // Place and decoration
  ['tent', 'Tent or canopy', 'rent', 'venue', ''],
  [21, 'Tables, chairs and floor mats', 'rent', 'venue', ''],
  [20, 'Jagge (mandap) with banana plants and bamboo', 'rent', 'decor', ''],
  [12, 'Sayapatri (marigold) garlands and flowers', 'buy', 'decor', ''],
  [13, 'Mango leaf toran for the entrance', 'buy', 'decor', ''],
  ['rangoli', 'Rangoli colours, or flour for the rekhi', 'buy', 'decor', ''],
  ['fire-safety', 'Fire extinguisher and a bucket of sand', 'borrow', 'venue', ''],
  [22, 'Sound system and microphone', 'rent', 'media', ''],
  // Gifts
  [16, 'Dakshina envelopes for the pandits', 'buy', 'gifts', ''],
  [17, 'Return gifts for guests', 'buy', 'gifts', ''],
  ['mama-phupu', 'Gifts for mama, phupu and sisters', 'buy', 'gifts', ''],
];

const vendors = [
  ['pandit', 'Pandit', 'puja'],
  ['venue', 'Venue or party palace', 'venue'],
  ['caterer', 'Caterer for the bhoj', 'food'],
  ['barber', 'Barber for the chhewar', 'puja'],
  ['jagge', 'Jagge and flower decoration', 'decor'],
  ['photo', 'Photographer and video', 'media'],
  ['baja', 'Panche baja or DJ', 'media'],
  ['rentals', 'Tent, table and chair rental', 'venue'],
  ['tailor', 'Tailor for daura suruwal', 'clothes'],
  ['cards', 'Nimto (invitation card) printer', 'other'],
  ['makeup', 'Mehendi, hair and makeup', 'clothes'],
  ['transport', 'Transport for guests', 'travel'],
];

// [id, task, days before the event (negative: after it)]
const tasks = [
  [0, 'Fix the sait (date and time) with the pandit', 160],
  [1, 'Set a budget', 155],
  [2, 'Book the venue', 145],
  ['fire', 'Ask the venue if a hom fire is allowed', 145],
  [3, 'Ask the pandit for the puja samagri list', 135],
  ['roles', 'Ask mama, phupu and sisters to take their parts', 130],
  [4, 'Finish the guest list', 120],
  [5, 'Tell guests who need to travel to save the date', 115],
  ['nepal-order', 'Order puja items, topi and clothes from Nepal', 110],
  [6, 'Book the caterer', 107],
  [7, 'Book photographer and music', 90],
  [8, 'Get the boys measured for daura suruwal', 85],
  [9, 'Have the boys start learning the Gayatri mantra and sandhya', 85],
  ['hair', 'Talk with the boys about the chhewar (head shaving)', 60],
  [10, 'Send the nimto (invitations)', 60],
  ['barber', 'Book the barber', 50],
  [11, 'Arrange places to stay and airport pickups', 45],
  [12, 'Confirm replies and give the caterer a head count', 21],
  ['rehearse', 'Go through the day with the pandit', 10],
  [13, 'Collect rented and borrowed things', 3],
  ['selroti', 'Make sel roti and sweets', 2],
  ['jagge', 'Set up the jagge and decorations', 1],
  [14, 'Return rented and borrowed things', -5],
  [15, 'Send thank-you messages', -14],
];

const ceremony = [
  ['purvanga', 'before', 'Purvanga and Nandimukhi shraddha', 'Pandit, parents, grandparents', 'Some families do this on the same morning'],
  ['ganesh', 'main', 'Ganesh, diyo and kalash puja', 'Pandit, parents, the boys', ''],
  ['hom', 'main', 'Jagge puja and lighting the hom fire', 'Pandit, father', ''],
  ['chhewar', 'main', 'Chudakarma (chhewar): the head is shaved, leaving the tupi', 'Mama, barber, phupu or sisters', 'Mama often makes the first cut, and phupu or a sister collects the hair'],
  ['bath', 'main', 'Holy bath, kaupin and yellow clothes', 'The boys, close family', ''],
  ['janai', 'main', 'Upanayan: receiving the janai', 'Pandit, father, the boys', ''],
  ['gayatri', 'main', 'Gayatri mantra whispered by the guru', 'Guru, father, mother, the boys', ''],
  ['danda', 'main', 'Receiving the danda, mekhala and jholi', 'Pandit, the boys', ''],
  ['bhiksha', 'main', 'Bhiksha: the boys ask for alms', 'Mother first, then relatives and guests', 'Keep rice, fruit and coins ready for guests to give'],
  ['veda', 'main', 'Vedarambha: the first lesson', 'Pandit, the boys', ''],
  ['samavartan', 'main', 'Samavartan: student life ends, new clothes and topi', 'The boys, mama and family', ''],
  ['tika', 'main', 'Tika, ashirbad and gifts', 'Everyone, elders first', ''],
  ['dakshina', 'main', 'Dakshina and thanks to the pandits', 'Parents, the boys', ''],
  ['bhoj', 'main', 'Bhoj (feast)', 'Everyone', ''],
  ['visarjan', 'after', 'Visarjan and clearing the jagge', 'Family', ''],
];

const entry = (list, id, data) => ({ id: `starter-${list}-${id}`, list, data: { done: false, ...data } });

/** Task dates count back from the event; mid-June 2027 until its date is set. */
export function suggestionsFor(list, eventDate) {
  switch (list) {
    case 'items':
      return items.map(([id, name, source, category, quantity]) => entry(list, id, { name, source, category, quantity }));
    case 'vendors':
      return vendors.map(([id, name, category]) => entry(list, id, { name, category }));
    case 'ceremony':
      return ceremony.map(([id, day, name, who, notes]) => entry(list, id, { name, day, who, notes }));
    case 'tasks':
      return tasks.map(([id, name, before]) => {
        const due = addDays(eventDate || '2027-06-15', -before);
        return entry(list, id, { name, due: due < today() ? today() : due });
      });
    default:
      return [];
  }
}

const itemCategories = Object.fromEntries(items.map(([id, , , category]) => [`starter-items-${id}`, category]));

/** Entries saved before categories existed get the one their suggestion has now. */
export const categoryOf = (entryRow) => entryRow.data.category ?? itemCategories[entryRow.id] ?? 'other';
