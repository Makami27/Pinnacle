// Sample data. Dates are relative to today so alerts always show in the demo.
// Later: replace with calls in a services/ folder that hit the Express API.
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)

export const products = [
  { id: 1, sku: 'PCM-500', name: 'Paracetamol 500mg', form: 'Tablet', category: 'Analgesic', cost: 620, wholesale: 850, reorder: 500 },
  { id: 2, sku: 'AMX-500', name: 'Amoxicillin 500mg', form: 'Capsule', category: 'Antibiotic', cost: 1900, wholesale: 2400, reorder: 300 },
  { id: 3, sku: 'INS-GLA', name: 'Insulin Glargine 100IU/ml', form: 'Injection', category: 'Antidiabetic', cost: 7600, wholesale: 9800, reorder: 100 },
  { id: 4, sku: 'VTC-1000', name: 'Vitamin C 1000mg', form: 'Tablet', category: 'Supplement', cost: 900, wholesale: 1300, reorder: 200 },
  { id: 5, sku: 'MET-850', name: 'Metformin 850mg', form: 'Tablet', category: 'Antidiabetic', cost: 1500, wholesale: 2100, reorder: 250 },
  { id: 6, sku: 'CTZ-10', name: 'Cetirizine 10mg', form: 'Tablet', category: 'Antihistamine', cost: 480, wholesale: 700, reorder: 300 },
  { id: 7, sku: 'AZI-250', name: 'Azithromycin 250mg', form: 'Capsule', category: 'Antibiotic', cost: 3100, wholesale: 4200, reorder: 150 },
  { id: 8, sku: 'ORS-SAC', name: 'ORS Sachets', form: 'Powder', category: 'Rehydration', cost: 150, wholesale: 240, reorder: 800 },
]

export const seedBatches = [
  { productId: 1, batch: 'PCM-B2411', expiry: day(260), qty: 700, received: day(-20) },
  { productId: 1, batch: 'PCM-B2456', expiry: day(540), qty: 1240, received: day(-34) },
  { productId: 2, batch: 'AMX-B2398', expiry: day(40), qty: 60, received: day(-48) },
  { productId: 2, batch: 'AMX-B2431', expiry: day(380), qty: 80, received: day(-62) },
  { productId: 3, batch: 'INS-B2377', expiry: day(75), qty: 35, received: day(-76) },
  { productId: 4, batch: 'VTC-B2402', expiry: day(55), qty: 180, received: day(-90) },
  { productId: 4, batch: 'VTC-B2460', expiry: day(400), qty: 380, received: day(-104) },
  { productId: 5, batch: 'MET-B2390', expiry: day(500), qty: 88, received: day(-118) },
  { productId: 6, batch: 'CTZ-B2415', expiry: day(610), qty: 920, received: day(-132) },
  { productId: 7, batch: 'AZI-B2420', expiry: day(200), qty: 210, received: day(-146) },
  { productId: 7, batch: 'AZI-B2447', expiry: day(450), qty: 340, received: day(-160) },
  { productId: 8, batch: 'ORS-B2433', expiry: day(330), qty: 2400, received: day(-174) },
]

export const customers = [
  { id: 1, name: 'Grace Pharmacy, Ikeja', type: 'Pharmacy', discount: 5, phone: '', contact: '', address: '' },
  { id: 2, name: 'Lagoon Medical Centre', type: 'Hospital', discount: 8, phone: '', contact: '', address: '' },
  { id: 3, name: 'Bright Health Distributors', type: 'Distributor', discount: 10, phone: '', contact: '', address: '' },
  { id: 4, name: 'Holy Rosary Hospital, Surulere', type: 'Hospital', discount: 6, phone: '', contact: '', address: '' },
  { id: 5, name: 'Emeka & Sons Chemists, Oshodi', type: 'Pharmacy', discount: 3, phone: '', contact: '', address: '' },
]

export const seedOrders = [
  { id: 'INV-2041', customer: 'Grace Pharmacy, Ikeja', amount: 1240000, status: 'Paid', date: '2 days ago' },
  { id: 'INV-2040', customer: 'Lagoon Medical Centre', amount: 3860000, status: 'Partial', date: '3 days ago' },
  { id: 'INV-2039', customer: 'Bright Health Distributors', amount: 2150000, status: 'Unpaid', date: '4 days ago' },
  { id: 'INV-2038', customer: 'Holy Rosary Hospital, Surulere', amount: 1675000, status: 'Paid', date: '6 days ago' },
  { id: 'INV-2037', customer: 'Emeka & Sons Chemists, Oshodi', amount: 420000, status: 'Paid', date: '8 days ago' },
]

export const revenueByMonth = [
  ['Jan', 21, 17], ['Feb', 24, 19], ['Mar', 23, 21], ['Apr', 29, 22], ['May', 31, 24], ['Jun', 30, 26],
  ['Jul', 35, 27], ['Aug', 37, 30], ['Sep', 36, 31], ['Oct', 41, 33], ['Nov', 43, 35], ['Dec', 48, 38],
].map(([month, thisYear, lastYear]) => ({ month, thisYear, lastYear }))

export const salesByCustomerType = [
  { name: 'Pharmacies', value: 58 },
  { name: 'Hospitals', value: 27 },
  { name: 'Distributors', value: 15 },
]

// Only Okota is a real branch. The others are placeholders for the demo.
export const branches = [
  { id: 1, name: 'Okota', area: 'Okota, Lagos', role: 'Main branch', status: 'Active', manager: 'To be assigned' },
  { id: 2, name: 'Ikeja', area: 'Ikeja, Lagos', role: 'Branch', status: 'Placeholder', manager: 'To be assigned' },
  { id: 3, name: 'Lekki', area: 'Lekki, Lagos', role: 'Branch', status: 'Placeholder', manager: 'To be assigned' },
  { id: 4, name: 'Surulere', area: 'Surulere, Lagos', role: 'Branch', status: 'Placeholder', manager: 'To be assigned' },
]

// Sample 30-day sales baseline for the Reports page (live orders are added on top).
export const bestSellers = [
  { name: 'Paracetamol 500mg', packs: 4200 },
  { name: 'Amoxicillin 500mg', packs: 2900 },
  { name: 'ORS Sachets', packs: 2600 },
  { name: 'Vitamin C 1000mg', packs: 1900 },
  { name: 'Cetirizine 10mg', packs: 1500 },
  { name: 'Azithromycin 250mg', packs: 900 },
]
