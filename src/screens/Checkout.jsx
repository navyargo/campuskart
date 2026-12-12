import { useEffect, useState } from 'react'
import { useStore, useBudget, inr, priceCart, isLateNight, CATS, allInPrice } from '../store.jsx'
import { CAMPUS, MENU, GROUP_ORDERS, VENDORS } from '../data.js'
import { Bar, Sheet, navigate } from '../components/ui.jsx'

const COOL_OFF_SECONDS = 10 // real product: 10 minutes. Shortened for the prototype.

export default function Checkout() {
  const { state, dispatch } = useStore()
  const b = useBudget()
  const late = isLateNight(state)
  const group = state.pendingGroup
  const [groupSize, setGroupSize] = useState(group ? group.members + 1 : 1)
  const [drop, setDrop] = useState(late ? 'locker' : 'gate2')
  const [slot, setSlot] = useState(late ? 'n1' : 'd1')
  const [pay, setPay] = useState('upi')
  const [sheet, setSheet] = useState(false)
  const [cool, setCool] = useState(null) // seconds remaining, or 0 when done
  const [placed, setPlaced] = useState(null)

  const p = priceCart(state.cart, { groupSize })
  const catOf = (l) => (late ? 'latenight' : l.cat)
  const byCat = {}
  p.lines.forEach((l, i) => { const c = catOf(l); byCat[c] = (byCat[c] || 0) + l.price * l.qty + (i === 0 ? p.feeTotal : 0) })

  const usesPass = pay === 'pass'
  const countsToBudget = !usesPass
  const overDaily = countsToBudget ? p.total - b.todayLeft : -1
  const catOver = Object.entries(byCat).map(([c, amt]) => ({ c, over: amt - b.cats[c].left })).filter((x) => x.over > 0)
  const overCat = countsToBudget && catOver.length ? catOver[0] : null
  const capOver = pay === 'wallet' && state.parent.linked && b.spentMonth + p.total > state.parent.cap
  const walletShort = pay === 'wallet' && state.parent.wallet < p.total
  const passShort = usesPass && (!p.all99 || state.messflex.meals < p.lines.reduce((s, l) => s + l.qty, 0))
  const overBy = Math.max(overDaily, overCat?.over || 0)
  const isOver = overBy > 0 || capOver
  const blocked = state.budget.mode === 'hard' && isOver

  useEffect(() => {
    if (cool === null || cool <= 0) return
    const t = setTimeout(() => setCool(cool - 1), 1000)
    return () => clearTimeout(t)
  }, [cool])

  if (placed) return <Placed order={placed} />
  if (!p.lines.length) {
    return (
      <div className="empty card">
        <p>Your cart is empty 🍽️</p>
        <button className="btn btn-primary" onClick={() => navigate('/food')}>Browse ₹99 meals</button>
      </div>
    )
  }

  const swapCandidate = (() => {
    const vendor = p.lines[0].vendor
    const pool = MENU.filter((m) => m.price === 99 && (late || m.id !== 'n1'))
    return pool.find((m) => m.vendor === vendor) || pool.find((m) => late && m.id === 'n1') || pool[0]
  })()

  function place({ borrowed = false } = {}) {
    const before = b.monthPct
    const otp = String(1000 + Math.floor(Math.random() * 9000))
    if (countsToBudget) {
      Object.entries(byCat).forEach(([cat, amt], i) => {
        dispatch({ type: 'txn', txn: { cat, amount: amt, label: p.lines.filter((l) => catOf(l) === cat).map((l) => l.name).join(', '), fees: i === 0 ? p.fees : { delivery: 0, platform: 0, packaging: 0 }, saved: i === 0 ? p.saved : 0 } })
      })
    } else {
      const meals = p.lines.reduce((s, l) => s + l.qty, 0)
      dispatch({ type: 'set', patch: { messflex: { ...state.messflex, meals: state.messflex.meals - meals } } })
      dispatch({ type: 'txn', txn: { cat: 'food', amount: 0, label: `${p.lines.map((l) => l.name).join(', ')} (MessFlex Pass)`, fees: p.fees, saved: p.saved } })
    }
    if (pay === 'wallet') dispatch({ type: 'parent', patch: { wallet: state.parent.wallet - p.total } })
    const patch = { pendingGroup: null }
    if (borrowed) patch.borrowsUsed = state.borrowsUsed + 1
    if (isOver && !borrowed) patch.streak = 0
    dispatch({ type: 'set', patch })
    const after = (b.spentMonth + (countsToBudget ? p.total : 0)) / b.available
    const crossed = [1, 0.8, 0.5].find((t) => before < t && after >= t)
    if (crossed) {
      dispatch({ type: 'toast', toast: { text: crossed === 1 ? "💛 You've used this month's budget. Your mess and ₹99 meals have you covered." : `Heads up: you've used ${crossed * 100}% of this month's budget, with ${b.daysLeft} days to go.`, tone: crossed === 1 ? 'warn' : '' } })
    }
    const order = { id: 'CK' + otp, otp, total: p.total, saved: p.saved, items: p.lines.map((l) => `${l.qty}× ${l.name}`), drop: CAMPUS.dropPoints.find((d) => d.id === drop), slot: CAMPUS.slots.find((s) => s.id === slot), locker: 10 + Math.floor(Math.random() * 25), group: groupSize > 1 ? { size: groupSize, host: group?.host } : null, overWithStreakReset: isOver && !borrowed, borrowed }
    dispatch({ type: 'order', order })
    setPlaced(order)
  }

  function askParent() {
    const req = { id: Math.random().toString(36).slice(2, 8), amount: Math.ceil((overBy || p.total) / 50) * 50, note: p.lines.map((l) => l.name).join(', '), status: 'pending', at: new Date().toISOString() }
    dispatch({ type: 'parent', patch: { requests: [req, ...state.parent.requests] } })
    dispatch({ type: 'toast', toast: { text: `📨 Asked ${state.parent.name} for ${inr(req.amount)}. Switch to Parent view to approve.` } })
    setSheet(false)
  }

  const metaBefore = Math.max(0, b.todayLeft)
  const metaAfter = b.todayLeft - (countsToBudget ? p.total : 0)

  return (
    <div className="checkout">
      <div className="stack-lg">
        <div className="page-head"><div><h1>Checkout</h1><p className="muted">{VENDORS[p.lines[0].vendor].name}{group && ` · Group order hosted by ${group.host}`}</p></div></div>

        <div className="card">
          {p.lines.map((l) => (
            <div key={l.id} className="line">
              <span>{l.emoji} {l.name}</span>
              <div className="stepper sm">
                <button aria-label="Remove one" onClick={() => dispatch({ type: 'cart/dec', id: l.id })}>−</button><span>{l.qty}</span><button aria-label="Add one" onClick={() => dispatch({ type: 'cart/add', id: l.id })}>+</button>
              </div>
              <b>{inr(l.price * l.qty)}</b>
            </div>
          ))}
          <div className="divider" />
          <div className="line muted"><span>Delivery {groupSize > 1 && `(split ${groupSize} ways)`}</span><span>{p.fees.delivery ? inr(p.fees.delivery) : '₹0'}</span></div>
          <div className="line muted"><span>Platform fee</span><span>{p.fees.platform ? inr(p.fees.platform) : '₹0'}</span></div>
          <div className="line muted"><span>Packaging</span><span>{p.fees.packaging ? inr(p.fees.packaging) : '₹0'}</span></div>
          <div className="line total"><span>All-in total</span><span>{inr(p.total)}</span></div>
          {p.all99 && <p className="hint ok">✨ ₹99 meals are always all-in. No delivery, platform or small-order fee.</p>}
          <p className="hint ok">🎉 You save {inr(p.saved)} vs a typical delivery app</p>
        </div>

        <div className="card">
          <h3>Group order</h3>
          <div className="chip-wrap">
            {[1, 2, 3, 4].map((n) => <button key={n} className={`chip ${groupSize === n ? 'active' : ''}`} onClick={() => setGroupSize(n)}>{n === 1 ? 'Just me' : `${n} people`}</button>)}
          </div>
          {groupSize > 1 && (
            <div className="split-box">
              <p className="small">Delivery fee split {groupSize} ways. Everyone prepays their share via <b>UPI collect</b> before the order locks, so nobody is left chasing money.</p>
              {Array.from({ length: groupSize - 1 }, (_, i) => <div key={i} className="line small"><span>📲 Collect request → {['Sneha', 'Kavya', 'Riya'][i]}</span><span className="pill">Paid ✓</span></div>)}
            </div>
          )}
        </div>

        <div className="card">
          <h3>Drop point</h3>
          <div className="radio-list">
            {CAMPUS.dropPoints.map((d) => (
              <label key={d.id} className={`radio ${drop === d.id ? 'active' : ''}`}><input type="radio" name="drop" checked={drop === d.id} onChange={() => setDrop(d.id)} /><div><strong>{d.label}</strong><small>{d.note}</small></div></label>
            ))}
          </div>
          <h3 className="mt">Delivery slot <span className="muted small">· curfew {CAMPUS.curfew}</span></h3>
          <div className="chip-wrap">
            {CAMPUS.slots.map((s) => <button key={s.id} className={`chip ${slot === s.id ? 'active' : ''}`} onClick={() => setSlot(s.id)} title={s.note}>{s.label} · {s.type}{s.note && ' ⏰'}</button>)}
          </div>
          <p className="hint">Batched slots keep delivery free. Express on-demand costs ₹25.</p>
        </div>

        <div className="card">
          <h3>Pay with</h3>
          <div className="radio-list">
            <label className={`radio ${pay === 'upi' ? 'active' : ''}`}><input type="radio" name="pay" checked={pay === 'upi'} onChange={() => setPay('upi')} /><div><strong>UPI</strong><small>GPay · PhonePe · Paytm · any UPI app</small></div></label>
            <label className={`radio ${pay === 'pass' ? 'active' : ''} ${!p.all99 ? 'disabled' : ''}`}><input type="radio" name="pay" disabled={!p.all99} checked={pay === 'pass'} onChange={() => setPay('pass')} /><div><strong>MessFlex Pass</strong><small>{p.all99 ? `${state.messflex.meals} meals left · already budgeted` : 'Only for ₹99 meals'}</small></div></label>
            {state.parent.linked && <label className={`radio ${pay === 'wallet' ? 'active' : ''}`}><input type="radio" name="pay" checked={pay === 'wallet'} onChange={() => setPay('wallet')} /><div><strong>Allowance wallet</strong><small>{inr(state.parent.wallet)} loaded by {state.parent.name}</small></div></label>}
          </div>
        </div>
      </div>

      <aside className="checkout-side">
        <div className="card meter-card">
          <h3>Budget meter</h3>
          {countsToBudget ? (
            <>
              <div className="meter-row"><span>Today</span><span><s className="muted">{inr(metaBefore)}</s> → <b className={metaAfter < 0 ? 'neg' : 'pos'}>{inr(metaAfter)}</b></span></div>
              <Bar pct={b.dailyLimit ? (b.spentToday + p.total) / b.dailyLimit : 1} markers />
              {Object.entries(byCat).map(([c, amt]) => {
                const cat = CATS.find((x) => x.id === c)
                return (
                  <div key={c} className="meter-row small"><span>{cat.emoji} {cat.label}</span><span>{inr(b.cats[c].left)} → <b className={b.cats[c].left - amt < 0 ? 'neg' : ''}>{inr(b.cats[c].left - amt)}</b></span></div>
                )
              })}
            </>
          ) : <p className="small">Paid from your prepaid MessFlex Pass. Today's budget stays at <b>{inr(b.todayLeft)}</b>.</p>}
          {isOver && state.budget.mode === 'soft' && <div className="alert warn">🔔 This takes you {capOver ? `past ${state.parent.name}'s monthly cap` : `${inr(overBy)} over ${overCat && overDaily <= 0 ? `your ${CATS.find((x) => x.id === overCat.c).label} budget` : "today's budget"}`}. Totally your call.</div>}
          {walletShort && <div className="alert warn">Wallet has {inr(state.parent.wallet)}. Choose UPI or ask for a top-up.</div>}
          {passShort && <div className="alert warn">Not enough Pass meals for this cart.</div>}
          {cool !== null && cool > 0 && <div className="alert cool">⏳ Craving test in progress 🍔 <b>{cool}s</b><br /><small>(10 min in the real app)</small></div>}
          {cool === 0 && <div className="alert">Still craving it? Fair enough. Go for it 👇</div>}

          {blocked && cool !== 0 ? (
            <button className="btn btn-primary btn-block" onClick={() => setSheet(true)} disabled={cool > 0}>
              {capOver ? `Over ${state.parent.name}'s cap. Let's figure this out` : `Over by ${inr(overBy)}. Let's figure this out`}
            </button>
          ) : (
            <button className="btn btn-primary btn-block" disabled={walletShort || passShort} onClick={() => place()}>Place order · {inr(p.total)}</button>
          )}
          <p className="muted small center">{state.budget.mode === 'hard' ? '🛑 Hard limit on' : '🔔 Soft limit on'} · <a href="#/budget" className="link">change</a></p>
        </div>
      </aside>

      <Sheet open={sheet} onClose={() => setSheet(false)} title={`You're ${inr(overBy)} over ${overCat && overDaily <= 0 ? `your ${CATS.find((x) => x.id === overCat.c).label} budget` : "today's budget"}`}>
        <p className="muted">No judgement, just options 👇</p>
        <div className="options">
          <button className="option" onClick={() => { dispatch({ type: 'cart/replace', cart: [{ id: swapCandidate.id, qty: 1 }] }); setSheet(false) }}>
            <span className="opt-icon">🔁</span><div><strong>Swap to {swapCandidate.name}</strong><small>{inr(allInPrice(swapCandidate))} all-in · saves {inr(p.total - 99)}</small></div>
          </button>
          {groupSize < 3 && (
            <button className="option" onClick={() => { setGroupSize(3); dispatch({ type: 'set', patch: { pendingGroup: GROUP_ORDERS[1] } }); setSheet(false) }}>
              <span className="opt-icon">👥</span><div><strong>Group up with {GROUP_ORDERS[1].host.split(' ')[0]} &amp; co.</strong><small>Delivery split 3 ways · your total drops to {inr(priceCart(state.cart, { groupSize: 3 }).total)}</small></div>
            </button>
          )}
          <button className="option" disabled={state.borrowsUsed >= 2 || capOver} onClick={() => { setSheet(false); place({ borrowed: true }) }}>
            <span className="opt-icon">📅</span><div><strong>Borrow from tomorrow</strong><small>{state.borrowsUsed >= 2 ? 'No borrows left this month' : `Tomorrow becomes about ${inr(Math.max(0, b.dailyLimit - overBy))} · ${2 - state.borrowsUsed} of 2 borrows left · streak safe`}</small></div>
          </button>
          <button className="option" onClick={() => { setCool(COOL_OFF_SECONDS); setSheet(false) }}>
            <span className="opt-icon">⏳</span><div><strong>Cool-off for 10 minutes</strong><small>Cart is saved. If you still want it after, confirm and go.</small></div>
          </button>
          {state.parent.linked && (
            <button className="option" onClick={askParent}>
              <span className="opt-icon">🙏</span><div><strong>Ask {state.parent.name} for a top-up</strong><small>Sends a one-tap request card</small></div>
            </button>
          )}
        </div>
      </Sheet>
    </div>
  )
}

function Placed({ order }) {
  const { state } = useStore()
  return (
    <div className="placed card">
      <div className="placed-emoji">✅</div>
      <h1>Order placed!</h1>
      <p className="muted">{order.items.join(' · ')}</p>
      <div className="otp-box">
        <small>{order.drop.id === 'locker' ? `Locker #${order.locker} · OTP` : 'Pickup OTP'}</small>
        <strong>{order.otp}</strong>
        <small>{order.drop.label} · {order.slot.label} slot</small>
      </div>
      <p className="hint ok">🎉 You saved {inr(order.saved)} vs a typical delivery app{order.group && ` · split with ${order.group.size - 1} friends`}</p>
      {order.overWithStreakReset ? <p className="hint">💪 Streak resets. A new one starts tomorrow.</p> : <p className="hint">🔥 {state.streak}-day streak intact{order.borrowed && ' (borrowed from tomorrow)'}</p>}
      <div className="row gap center">
        <button className="btn btn-primary" onClick={() => navigate('/')}>Back home</button>
        <button className="btn btn-outline" onClick={() => navigate('/budget')}>See budget</button>
      </div>
    </div>
  )
}
