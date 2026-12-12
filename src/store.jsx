import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { MENU, FEES } from './data.js'

const KEY = 'campuskart-state-v1'
export const CATS = [
  { id: 'food', label: 'Food', emoji: '🍛', color: 'var(--c-food)' },
  { id: 'essentials', label: 'Essentials', emoji: '🧴', color: 'var(--c-ess)' },
  { id: 'treats', label: 'Treats', emoji: '🍩', color: 'var(--c-treat)' },
  { id: 'latenight', label: 'Late-night', emoji: '🌙', color: 'var(--c-late)' },
]

export const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')
const uid = () => Math.random().toString(36).slice(2, 9)

// Deterministic seed spending for earlier days of this month so the dashboard has history.
function seedTxns() {
  const now = new Date()
  const txns = []
  let s = 7
  const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const labels = {
    food: ['Mini Thali', 'Rajma Chawal + Lassi', 'Masala Dosa combo', 'Chole Kulche combo', 'Egg Curry Bowl'],
    treats: ['Rasmalai', 'Chai + Bun Maska', 'Loaded Fries'],
    latenight: ['Maggi + Cold Coffee', 'Pizza (late)', 'Burger meal (late)'],
    essentials: ['Toothpaste + soap', 'Notebook', 'Phone cable'],
  }
  for (let d = 1; d < now.getDate(); d++) {
    const n = 1 + Math.floor(rand() * 2)
    for (let i = 0; i < n; i++) {
      const r = rand()
      const cat = r < 0.62 ? 'food' : r < 0.78 ? 'treats' : r < 0.92 ? 'latenight' : 'essentials'
      const base = cat === 'food' ? (rand() < 0.6 ? 99 : 129 + Math.floor(rand() * 3) * 10)
        : cat === 'treats' ? 49 + Math.floor(rand() * 4) * 30
        : cat === 'latenight' ? 99 + Math.floor(rand() * 3) * 60
        : 80 + Math.floor(rand() * 3) * 60
      const is99 = base === 99
      const fees = is99 ? { delivery: 0, platform: 0, packaging: 0 } : { delivery: rand() < 0.4 ? 5 : FEES.delivery, platform: FEES.platform, packaging: cat === 'essentials' ? 0 : FEES.packaging }
      const date = new Date(now.getFullYear(), now.getMonth(), d, cat === 'latenight' ? 23 : 13 + i * 6)
      txns.push({ id: uid(), date: date.toISOString(), label: labels[cat][Math.floor(rand() * labels[cat].length)], cat, amount: base + fees.delivery + fees.platform + fees.packaging, fees, saved: is99 ? 38 : Math.floor(rand() * 25), source: 'self' })
    }
  }
  const g = new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 4), 19)
  txns.push({ id: uid(), date: g.toISOString(), label: '🎁 Exam Power Box from Paapa', cat: 'food', amount: 699, fees: { delivery: 0, platform: 0, packaging: 0 }, saved: 0, source: 'gift' })
  return txns
}

const initial = () => ({
  onboarded: false,
  role: 'student',
  profile: { name: 'Ananya', room: 'C-212' },
  budget: { monthly: 5000, mode: 'soft', split: { food: 62, essentials: 14, treats: 14, latenight: 10 }, rollover: 320, rolloverTo: 'next', topup: 0 },
  budgetMode: true,
  txns: seedTxns(),
  borrowsUsed: 0,
  streak: 6,
  bestStreak: 11,
  jar: { goal: 'New laptop 💻', target: 40000, saved: 3240 },
  cart: [],
  messflex: { meals: 14, total: 20, balance: 0 },
  parent: { linked: true, name: 'Paapa', wallet: 1800, cap: 6000, lateCap: 400, shareDetails: false, autopay: true, autopayAmt: 5000, requests: [] },
  gifts: [{ id: 'gf1', box: 'Diwali Mithai Box', from: 'Paapa', date: '', status: 'Delivered', surprise: false }],
  orders: [],
  warned: {},
  demoLateNight: false,
  nudges: true,
  toast: null,
})

function reducer(state, a) {
  switch (a.type) {
    case 'set': return { ...state, ...a.patch }
    case 'budget': return { ...state, budget: { ...state.budget, ...a.patch } }
    case 'parent': return { ...state, parent: { ...state.parent, ...a.patch } }
    case 'jar': return { ...state, jar: { ...state.jar, ...a.patch } }
    case 'toast': return { ...state, toast: a.toast ? { id: uid(), ...a.toast } : null }
    case 'cart/add': {
      const ex = state.cart.find((c) => c.id === a.id)
      const cart = ex ? state.cart.map((c) => (c.id === a.id ? { ...c, qty: c.qty + 1 } : c)) : [...state.cart, { id: a.id, qty: 1 }]
      return { ...state, cart }
    }
    case 'cart/dec': {
      const cart = state.cart.map((c) => (c.id === a.id ? { ...c, qty: c.qty - 1 } : c)).filter((c) => c.qty > 0)
      return { ...state, cart }
    }
    case 'cart/replace': return { ...state, cart: a.cart }
    case 'txn': {
      const txns = [...state.txns, { id: uid(), date: new Date().toISOString(), source: 'self', ...a.txn }]
      return { ...state, txns }
    }
    case 'order': return { ...state, orders: [a.order, ...state.orders], cart: [] }
    case 'reset': return { ...initial(), onboarded: a.keepOnboarded ?? false }
    default: return state
  }
}

const Ctx = createContext(null)

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initial(), ...JSON.parse(raw), toast: null }
  } catch { /* storage unavailable: fall through */ }
  return initial()
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  }, [state])
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

export const isLateNight = (state) => state.demoLateNight || new Date().getHours() >= 22

/** All derived budget numbers in one place. */
export function useBudget() {
  const { state } = useStore()
  return useMemo(() => computeBudget(state), [state])
}

export function computeBudget(state) {
  const now = new Date()
  const y = now.getFullYear(), m = now.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  const daysLeft = daysInMonth - now.getDate() + 1
  const sameDay = (d) => d.getFullYear() === y && d.getMonth() === m && d.getDate() === now.getDate()
  const own = state.txns.filter((t) => t.source !== 'gift' && t.source !== 'pass-topup').map((t) => ({ ...t, d: new Date(t.date) }))
  const month = own.filter((t) => t.d.getFullYear() === y && t.d.getMonth() === m)
  const spentMonth = month.reduce((s, t) => s + t.amount, 0)
  const spentToday = month.filter((t) => sameDay(t.d)).reduce((s, t) => s + t.amount, 0)
  const available = state.budget.monthly + (state.budget.rolloverTo === 'next' ? state.budget.rollover : 0) + (state.budget.topup || 0)
  const dailyLimit = Math.max(0, Math.round((available - (spentMonth - spentToday)) / daysLeft))
  const todayLeft = dailyLimit - spentToday
  const monthLeft = available - spentMonth
  const cats = Object.fromEntries(
    Object.entries(state.budget.split).map(([k, pct]) => {
      const limit = Math.round((available * pct) / 100)
      const spent = month.filter((t) => t.cat === k).reduce((s, t) => s + t.amount, 0)
      return [k, { limit, spent, left: limit - spent, pct: limit ? spent / limit : 0 }]
    })
  )
  const fees = month.reduce((f, t) => ({ delivery: f.delivery + (t.fees?.delivery || 0), platform: f.platform + (t.fees?.platform || 0), packaging: f.packaging + (t.fees?.packaging || 0) }), { delivery: 0, platform: 0, packaging: 0 })
  const saved = month.reduce((s, t) => s + (t.saved || 0), 0)
  const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 6); weekAgo.setHours(0, 0, 0, 0)
  const week = month.filter((t) => t.d >= weekAgo)
  const byDay = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekAgo); d.setDate(weekAgo.getDate() + i)
    const amt = own.filter((t) => t.d.toDateString() === d.toDateString()).reduce((s, t) => s + t.amount, 0)
    return { label: d.toLocaleDateString('en-IN', { weekday: 'short' }).slice(0, 2), amt, today: i === 6 }
  })
  const gifted = state.txns.filter((t) => t.source === 'gift' && new Date(t.date).getMonth() === m).reduce((s, t) => s + t.amount, 0)
  return {
    daysInMonth, daysLeft, spentMonth, spentToday, available, dailyLimit, todayLeft, monthLeft,
    monthPct: available ? spentMonth / available : 0, cats, fees, saved, week, byDay, gifted,
    weekSpent: week.reduce((s, t) => s + t.amount, 0), meals: month.filter((t) => t.cat === 'food' || t.cat === 'latenight').length,
  }
}

/** Price a cart. ₹99 meals are always all-in (no fees). Group orders split delivery N ways. */
export function priceCart(cart, { groupSize = 1, express = false } = {}) {
  const lines = cart.map((c) => ({ ...MENU.find((m) => m.id === c.id), qty: c.qty })).filter((l) => l.id)
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const all99 = lines.length > 0 && lines.every((l) => l.price === 99)
  const fees = all99 && !express
    ? { delivery: 0, platform: 0, packaging: 0 }
    : { delivery: Math.round((express ? FEES.express : FEES.delivery) / groupSize), platform: FEES.platform, packaging: lines.some((l) => l.price !== 99) ? FEES.packaging : 0 }
  const feeTotal = fees.delivery + fees.platform + fees.packaging
  // "saved" = vs a typical aggregator: ₹45 fees + small-order fee
  const typical = subtotal + 45 + (subtotal < 149 ? 15 : 0)
  return { lines, subtotal, fees, feeTotal, total: subtotal + feeTotal, all99, saved: Math.max(0, typical - (subtotal + feeTotal)) }
}

/** Fee-inclusive price of a single menu item (used by Budget Mode filtering). */
export const allInPrice = (item) => (item.price === 99 ? 99 : item.price + FEES.delivery + FEES.platform + FEES.packaging)
