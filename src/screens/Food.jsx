import { useState } from 'react'
import { useStore, useBudget, inr, allInPrice, isLateNight } from '../store.jsx'
import { MENU } from '../data.js'
import { ItemCard, Toggle } from '../components/ui.jsx'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: '99', label: '₹99 meals' },
  { id: 'combo', label: 'Combos' },
  { id: 'healthy', label: '🥗 Healthy' },
  { id: 'veg', label: '🟢 Veg' },
  { id: 'treats', label: '🍩 Treats' },
]

export default function Food() {
  const { state, dispatch } = useStore()
  const b = useBudget()
  const [f, setF] = useState('all')
  const left = Math.max(0, b.todayLeft)
  const late = isLateNight(state)

  let items = MENU.filter((m) => late || m.id !== 'n1')
  if (f === '99') items = items.filter((m) => m.price === 99)
  if (f === 'combo') items = items.filter((m) => m.group === 'combo')
  if (f === 'healthy') items = items.filter((m) => m.healthy)
  if (f === 'veg') items = items.filter((m) => m.veg)
  if (f === 'treats') items = items.filter((m) => m.cat === 'treats')
  const rank = (m) => (m.price === 99 ? 0 : m.group === 'combo' ? 1 : 2)
  items = [...items].sort((a, c) => rank(a) - rank(c) || a.price - c.price)
  const visible = state.budgetMode ? items.filter((m) => allInPrice(m) <= left) : items

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div><h1>MessFlex</h1><p className="muted">Canteens, dhabas and cloud kitchens around campus. Delivered to Gate 2 or your hostel locker.</p></div>
        <div className="budget-mode inline">
          <Toggle on={state.budgetMode} label="Budget Mode" onChange={(v) => dispatch({ type: 'set', patch: { budgetMode: v } })} />
          <div><strong>Budget Mode</strong><small>{state.budgetMode ? `Fits ${inr(left)}` : 'Off'}</small></div>
        </div>
      </div>
      <div className="chip-wrap scroll">
        {FILTERS.map((x) => <button key={x.id} className={`chip ${f === x.id ? 'active' : ''}`} onClick={() => setF(x.id)}>{x.label}</button>)}
      </div>
      {visible.length === 0 ? (
        <div className="empty card">
          <p>Nothing here fits {inr(left)} right now 🤏</p>
          <p className="muted small">Your mess is serving dinner tonight, or you can borrow from tomorrow at checkout.</p>
          <button className="btn btn-outline" onClick={() => dispatch({ type: 'set', patch: { budgetMode: false } })}>Show everything anyway</button>
        </div>
      ) : (
        <div className="grid-items">{visible.map((m) => <ItemCard key={m.id} item={m} />)}</div>
      )}
      {state.budgetMode && items.length > visible.length && <p className="hint center">{items.length - visible.length} item(s) hidden because they're over today's budget.</p>}
    </div>
  )
}
