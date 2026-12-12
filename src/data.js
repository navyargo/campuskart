// Mock catalogue and campus data for the prototype.

export const CAMPUS = {
  college: 'Pune Institute of Engineering',
  hostel: 'Hostel 4 (Girls) · Block C',
  curfew: '22:30',
  dropPoints: [
    { id: 'gate2', label: 'Gate 2 · CampusKart Point', note: 'Staffed during slots' },
    { id: 'locker', label: 'Hostel 4 Lobby Locker', note: 'OTP unlock · hot-hold 30 min' },
    { id: 'amb', label: 'Ambassador handover (Priya, C-Wing)', note: 'Hand-delivered to your floor' },
  ],
  slots: [
    { id: 'l1', label: '12:30 pm', type: 'Lunch' },
    { id: 'l2', label: '1:30 pm', type: 'Lunch' },
    { id: 's1', label: '5:00 pm', type: 'Snack' },
    { id: 'd1', label: '8:00 pm', type: 'Dinner' },
    { id: 'd2', label: '9:00 pm', type: 'Dinner' },
    { id: 'n1', label: '10:00 pm', type: 'Late-night', note: 'Last slot before curfew' },
  ],
}

export const VENDORS = {
  sharma: { name: 'Sharma Canteen', rating: 4.4, verified: true },
  annapurna: { name: 'Annapurna Mess', rating: 4.3, verified: true },
  bowl: { name: 'The Bowl Co.', rating: 4.5, verified: true },
  chai: { name: 'Chai Adda', rating: 4.6, verified: true },
  dosa: { name: 'Udupi Corner', rating: 4.2, verified: true },
  burger: { name: 'Bun Intended', rating: 4.1, verified: false },
  sweet: { name: 'Mithai Junction', rating: 4.5, verified: true },
}

// cat: food | treats  (late-night is decided by order time)
// fee: delivery+platform+packaging charged on non-₹99 items
export const MENU = [
  { id: 'm1', name: 'Rajma Chawal + Lassi', vendor: 'sharma', price: 99, cat: 'food', tag: '₹99', veg: true, healthy: false, emoji: '🍛', group: '99' },
  { id: 'm2', name: 'Mini Thali (2 roti, dal, sabzi, rice)', vendor: 'annapurna', price: 99, cat: 'food', tag: '₹99', veg: true, healthy: true, emoji: '🥘', group: '99' },
  { id: 'm3', name: 'Paneer Kathi Roll + Nimbu Pani', vendor: 'sharma', price: 99, cat: 'food', tag: '₹99', veg: true, healthy: false, emoji: '🌯', group: '99' },
  { id: 'm4', name: 'Millet Khichdi Bowl', vendor: 'bowl', price: 99, cat: 'food', tag: '₹99 · Healthy', veg: true, healthy: true, emoji: '🥣', group: '99' },
  { id: 'm5', name: 'Egg Curry Rice Bowl', vendor: 'bowl', price: 99, cat: 'food', tag: '₹99 · Protein', veg: false, healthy: true, emoji: '🍳', group: '99' },
  { id: 'm6', name: 'Masala Dosa + Filter Coffee', vendor: 'dosa', price: 99, cat: 'food', tag: '₹99', veg: true, healthy: false, emoji: '🥞', group: '99' },
  { id: 'c1', name: 'Chole Kulche + Gulab Jamun', vendor: 'annapurna', price: 129, cat: 'food', tag: 'Combo', veg: true, healthy: false, emoji: '🫓', group: 'combo' },
  { id: 'c2', name: 'Chicken Biryani + Raita', vendor: 'bowl', price: 149, cat: 'food', tag: 'Combo', veg: false, healthy: false, emoji: '🍗', group: 'combo' },
  { id: 'c3', name: 'Veg Pulao + Paneer Butter Masala', vendor: 'sharma', price: 139, cat: 'food', tag: 'Combo', veg: true, healthy: false, emoji: '🍚', group: 'combo' },
  { id: 'c4', name: 'Grilled Paneer Protein Bowl', vendor: 'bowl', price: 159, cat: 'food', tag: 'Healthy combo', veg: true, healthy: true, emoji: '🥗', group: 'combo' },
  { id: 'n1', name: 'Maggi + Cold Coffee', vendor: 'chai', price: 99, cat: 'food', tag: '₹99 · Late-night', veg: true, healthy: false, emoji: '🍜', group: '99' },
  { id: 'n2', name: 'Cheese Burger Meal + Shake', vendor: 'burger', price: 289, cat: 'treats', tag: 'Treat', veg: false, healthy: false, emoji: '🍔', group: 'other' },
  { id: 'n3', name: 'Loaded Fries', vendor: 'burger', price: 149, cat: 'treats', tag: 'Treat', veg: true, healthy: false, emoji: '🍟', group: 'other' },
  { id: 't1', name: 'Kesar Rasmalai (2 pc)', vendor: 'sweet', price: 79, cat: 'treats', tag: 'Treat', veg: true, healthy: false, emoji: '🍮', group: 'other' },
  { id: 't2', name: 'Masala Chai + Bun Maska', vendor: 'chai', price: 49, cat: 'treats', tag: 'Snack', veg: true, healthy: false, emoji: '☕', group: 'other' },
  { id: 'p1', name: 'Margherita Pizza (8")', vendor: 'burger', price: 219, cat: 'treats', tag: 'Treat', veg: true, healthy: false, emoji: '🍕', group: 'other' },
]

// Fees for anything that is NOT a ₹99 meal (₹99 meals are always all-in).
export const FEES = { delivery: 15, platform: 5, packaging: 8, express: 25 }

export const GROUP_ORDERS = [
  { id: 'g1', host: 'Sneha (C-204)', vendor: 'annapurna', members: 2, locksIn: 12, slot: '8:00 pm', saving: 40 },
  { id: 'g2', host: 'Kavya (C-311)', vendor: 'bowl', members: 3, locksIn: 25, slot: '9:00 pm', saving: 52 },
]

export const MESS_MENU = {
  today: { lunch: 'Dal tadka, aloo gobi, rice, roti', dinner: 'Paneer butter masala, jeera rice, roti, kheer', rating: 4.2 },
  tomorrow: { lunch: 'Rajma, rice, salad', dinner: 'Lauki chana dal, roti', rating: 1.9 },
}

export const FROMHOME_BOXES = [
  { id: 'fh1', occasion: 'Exam', name: 'Exam Power Box', price: 699, emoji: '📚', items: 'Dry fruits, chikki, instant upma cups, Bournvita sachets, handwritten note' },
  { id: 'fh2', occasion: 'Exam', name: 'Late-Night Study Kit', price: 499, emoji: '🌙', items: 'Green tea, makhana, peanut chikki, energy bars, eye mask' },
  { id: 'fh3', occasion: 'Birthday', name: 'Birthday Surprise', price: 1299, emoji: '🎂', items: '½ kg cake, candles, balloons, card, room decor' },
  { id: 'fh4', occasion: 'Birthday', name: 'Midnight Cake Drop', price: 799, emoji: '🧁', items: '½ kg cake + card at 11:59 pm via ambassador' },
  { id: 'fh5', occasion: 'Festival', name: 'Diwali Mithai Box', price: 899, emoji: '🪔', items: 'Kaju katli, soan papdi, diyas, dry fruits' },
  { id: 'fh6', occasion: 'Festival', name: 'Pongal / Sankranti Box', price: 749, emoji: '🌾', items: 'Sakkarai pongal mix, til laddoo, murukku, sugarcane' },
  { id: 'fh7', occasion: 'Just because', name: 'Ghar Ka Khana Dinner', price: 149, emoji: '🍲', items: 'Home-chef cooked regional meal near campus' },
]

export const RESET_ITEMS = [
  { id: 'r1', name: 'Detergent 2kg', price: 220, shared: true, emoji: '🧺' },
  { id: 'r2', name: 'Room freshener + dustbin bags', price: 180, shared: true, emoji: '🗑️' },
  { id: 'r3', name: 'Floor cleaner + mop refill', price: 210, shared: true, emoji: '🧽' },
  { id: 'r4', name: 'Toiletry kit (soap, shampoo, paste)', price: 349, shared: false, emoji: '🧴' },
  { id: 'r5', name: 'Notebooks ×6 + pens', price: 260, shared: false, emoji: '📓' },
  { id: 'r6', name: 'Lab coat', price: 299, shared: false, emoji: '🥼' },
  { id: 'r7', name: '20W fast charger', price: 449, shared: false, emoji: '🔌' },
]

export const MOVEIN_KITS = [
  { id: 'basic', name: 'Basic', price: 1999, items: ['Bedsheet + pillow', 'Bucket + mug', 'Hangers ×12', 'Toiletry starter', 'Lock + keys'] },
  { id: 'comfort', name: 'Comfort', price: 3499, items: ['Everything in Basic', 'Mattress protector', 'ISI extension board (hostel-safe)', 'Storage boxes ×3', 'Stationery pack', 'Study lamp (LED)'] },
  { id: 'premium', name: 'Premium', price: 5499, items: ['Everything in Comfort', 'Memory-foam pillow', 'Shoe rack', 'Laundry bag + basket', 'Mini first-aid kit', 'Curtain set'] },
]

export const HOSTEL_RULES = ['No immersion rods or heaters', 'Max 500W per room appliance', 'Bucket max 20L', 'Single bed (3×6 ft) sheets']
