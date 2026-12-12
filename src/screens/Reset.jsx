import { useState } from 'react'
import { useStore, useBudget, inr } from '../store.jsx'
import { RESET_ITEMS } from '../data.js'
import { Section, Toggle } from '../components/ui.jsx'

export default function Reset() {
  const { dispatch } = useStore()
  const b = useBudget()
  const [picked, setPicked] = useState(() => RESET_ITEMS.map((i) => i.id))
  const [roommates, setRoommates] = useState(3)
  const [sub, setSub] = useState(true)

  const items = RESET_ITEMS.filter((i) => picked.includes(i.id))
  const shared = items.filter((i) => i.shared).reduce((s, i) => s + i.price, 0)
  const mine = items.filter((i) => !i.shared).reduce((s, i) => s + i.price, 0)
  const myTotal = Math.round(mine + shared / roommates)
  const perMonth = Math.round(myTotal / 6)
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  const order = () => {
    dispatch({ type: 'txn', txn: { cat: 'essentials', amount: myTotal, label: `RoomieReset kit (${items.length} items, split ${roommates} ways)`, fees: { delivery: 0, platform: 0, packaging: 0 }, saved: Math.round(shared - shared / roommates) } })
    dispatch({ type: 'toast', toast: { text: `🧴 Reset kit ordered. UPI collect sent to ${roommates - 1} roommate(s) for shared items.`, tone: 'ok' } })
  }

  return (
    <div className="stack-lg">
      <div className="page-head"><div><h1>RoomieReset</h1><p className="muted">Semester-start restock of hostel and academic essentials, delivered before classes begin. Split shared stuff with roommates automatically.</p></div></div>

      <div className="checkout">
        <Section title="Your semester kit">
          <div className="card">
            {RESET_ITEMS.map((i) => (
              <label key={i.id} className="line check">
                <input type="checkbox" checked={picked.includes(i.id)} onChange={() => toggle(i.id)} />
                <span>{i.emoji} {i.name} {i.shared && <span className="pill">shared</span>}</span>
                <b>{inr(i.price)}</b>
              </label>
            ))}
          </div>
        </Section>
        <aside className="checkout-side">
          <div className="card stack-sm">
            <h3>Roommate split</h3>
            <div className="seg">{[1, 2, 3, 4].map((n) => <button key={n} className={roommates === n ? 'active' : ''} onClick={() => setRoommates(n)}>{n === 1 ? 'Solo' : `${n}-sharing`}</button>)}</div>
            <div className="line small"><span>My items</span><span>{inr(mine)}</span></div>
            <div className="line small"><span>Shared ({inr(shared)} ÷ {roommates})</span><span>{inr(shared / roommates)}</span></div>
            <div className="line total"><span>My share</span><span>{inr(myTotal)}</span></div>
            <p className="hint">📆 Shown in your budget as about <b>{inr(perMonth)}/month</b> over the semester. Essentials budget left: {inr(b.cats.essentials.left)}.</p>
            <div className="row-between"><span>Monthly toiletry refill<br /><small className="muted">₹349/mo · skip or pause any month</small></span><Toggle on={sub} label="Subscription" onChange={setSub} /></div>
            <button className="btn btn-primary btn-block" disabled={!items.length} onClick={order}>Order kit · {inr(myTotal)}</button>
          </div>
        </aside>
      </div>
    </div>
  )
}
