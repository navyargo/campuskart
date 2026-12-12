import { useState } from 'react'
import { useStore, useBudget, inr, CATS } from '../store.jsx'
import { Ring, Bar, Section, Stat, Toggle, Sheet } from '../components/ui.jsx'

export default function Budget() {
  const { state, dispatch } = useStore()
  const b = useBudget()
  const [move, setMove] = useState(false)
  const [from, setFrom] = useState('treats')
  const [to, setTo] = useState('food')
  const [amt, setAmt] = useState(200)
  const [wrapped, setWrapped] = useState(false)

  const feeTotal = b.fees.delivery + b.fees.platform + b.fees.packaging
  const maxDay = Math.max(b.dailyLimit, ...b.byDay.map((d) => d.amt), 1)
  const topCats = CATS.map((c) => ({ ...c, spent: b.cats[c.id].spent })).sort((a, c) => c.spent - a.spent)
  const lateShare = b.cats.latenight.spent
  const recent = [...state.txns].sort((a, c) => new Date(c.date) - new Date(a.date)).slice(0, 8)
  const projected = Math.round((b.spentMonth / Math.max(1, b.daysInMonth - b.daysLeft + 1)) * b.daysInMonth)
  const underBy = b.available - projected

  function doMove() {
    const pct = Math.round((amt / b.available) * 100)
    const split = { ...state.budget.split }
    const real = Math.min(pct, split[from])
    split[from] -= real; split[to] += real
    dispatch({ type: 'budget', patch: { split } })
    dispatch({ type: 'toast', toast: { text: `Moved about ${inr((real * b.available) / 100)} from ${from} to ${to}` } })
    setMove(false)
  }

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div><h1>Your budget</h1><p className="muted">{new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })} · {b.daysLeft} days to go</p></div>
        <button className="btn btn-outline" onClick={() => setWrapped(true)}>✨ Month so far, Wrapped</button>
      </div>

      <div className="dash-top">
        <div className="card ring-card">
          <Ring size={170} stroke={14} pct={b.monthPct} label={inr(b.monthLeft)} sub={`left of ${inr(b.available)}`} />
          <div className="ring-legend">
            <Stat label="Spent" value={inr(b.spentMonth)} />
            <Stat label="Today" value={inr(Math.max(0, b.todayLeft))} sub={`of ${inr(b.dailyLimit)}`} tone={b.todayLeft < 0 ? 'neg' : ''} />
            <Stat label="Rollover" value={inr(state.budget.rollover)} sub="from last month" />
            {state.budget.topup > 0 && <Stat label="Top-ups" value={inr(state.budget.topup)} sub={`from ${state.parent.name}`} />}
          </div>
        </div>
        <div className="card streak-card">
          <div className="streak-flame">🔥</div>
          <strong className="streak-num">{state.streak} days</strong>
          <span className="muted">under budget · best {state.bestStreak}</span>
          <div className="streak-track">{Array.from({ length: 7 }, (_, i) => <i key={i} className={i < state.streak % 7 || (state.streak >= 7 && state.streak % 7 === 0) ? 'on' : ''} />)}</div>
          <p className="small">{state.streak < 7 ? `${7 - state.streak} more day${7 - state.streak > 1 ? 's' : ''} → free drink with your next ₹99 meal 🥤` : state.streak < 30 ? `${30 - state.streak} days → free MessFlex meal + badge 🏅` : 'Budget Boss unlocked 👑'}</p>
        </div>
      </div>

      <div className={`card insight ${underBy >= 0 ? 'ok' : 'warn'}`}>
        <span className="insight-icon">{underBy >= 0 ? '🌱' : '🧭'}</span>
        <div>
          <strong>{underBy >= 0 ? `At this pace you'll finish ${inr(underBy)} under. That goes to ${state.budget.rolloverTo === 'jar' ? state.jar.goal : 'next month'}.` : `At this pace you'll be about ${inr(-underBy)} over by month-end.`}</strong>
          <p className="small muted">{underBy >= 0 ? 'Nice rhythm. Keep the ₹99 meals coming.' : `Swapping 2 late-night orders a week for ₹99 meals would close most of that gap. Late-night is ${inr(lateShare)} so far.`}</p>
        </div>
      </div>

      <Section title="Category budgets" action={<button className="link-btn" onClick={() => setMove(true)}>⇄ Move ₹ between</button>}>
        <div className="grid-2">
          {CATS.map((c) => {
            const x = b.cats[c.id]
            return (
              <div key={c.id} className="card cat-card">
                <div className="row-between"><strong>{c.emoji} {c.label}</strong><span className={x.left < 0 ? 'neg' : 'muted'}>{x.left < 0 ? `${inr(-x.left)} over` : `${inr(x.left)} left`}</span></div>
                <Bar pct={x.pct} markers />
                <small className="muted">{inr(x.spent)} of {inr(x.limit)} · {state.budget.split[c.id]}%</small>
              </div>
            )
          })}
        </div>
      </Section>

      <div className="grid-2">
        <Section title="This week">
          <div className="card">
            <div className="week-chart" role="img" aria-label="Spending per day this week">
              {b.byDay.map((d, i) => (
                <div key={i} className="week-col">
                  <span className="week-val">{d.amt ? inr(d.amt) : ''}</span>
                  <div className="week-area"><div className={`week-bar ${d.amt > b.dailyLimit ? 'over' : ''} ${d.today ? 'today' : ''}`} style={{ height: `${(d.amt / maxDay) * 100}%` }} /></div>
                  <small>{d.label}</small>
                </div>
              ))}
              <div className="week-limit" style={{ bottom: `${20 + (b.dailyLimit / maxDay) * 130}px` }}><span>daily {inr(b.dailyLimit)}</span></div>
            </div>
            <p className="small">Spent <b>{inr(b.weekSpent)}</b> in 7 days · top category <b>{topCats[0].emoji} {topCats[0].label}</b></p>
          </div>
        </Section>

        <Section title="Where the money goes">
          <div className="card">
            <div className="stack-sm">
              <div className="row-between"><span>🎉 You saved with offers & groups</span><b className="pos">{inr(b.saved)}</b></div>
              <div className="divider" />
              <p className="small muted">Fees paid this month: {inr(feeTotal)}</p>
              {[['Delivery', b.fees.delivery, 'var(--c-food)'], ['Platform', b.fees.platform, 'var(--c-ess)'], ['Packaging', b.fees.packaging, 'var(--c-treat)']].map(([l, v, col]) => (
                <div key={l} className="fee-row"><span>{l}</span><div className="bar thin"><div className="bar-fill" style={{ width: `${feeTotal ? (v / feeTotal) * 100 : 0}%`, background: col }} /></div><b>{inr(v)}</b></div>
              ))}
              <p className="hint">💡 ₹99 meals and group orders have ₹0 delivery. {b.fees.delivery > 100 && `Grouping up 3×/week could save about ${inr(b.fees.delivery * 0.6)} next month.`}</p>
              {b.gifted > 0 && <p className="hint ok">🎁 {inr(b.gifted)} gifted from home this month. Doesn't count against your budget.</p>}
            </div>
          </div>
        </Section>
      </div>

      <div className="grid-2">
        <Section title="Savings Jar">
          <div className="card">
            <div className="row-between"><strong>{state.jar.goal}</strong><span className="muted">{inr(state.jar.saved)} / {inr(state.jar.target)}</span></div>
            <Bar pct={state.jar.saved / state.jar.target} color="var(--accent)" />
            <p className="small">Where should unspent budget go at month-end?</p>
            <div className="chip-wrap">
              {[['next', '➡️ Next month'], ['jar', '🫙 Savings Jar'], ['treat', '🍕 Treat bonus']].map(([k, l]) => (
                <button key={k} className={`chip ${state.budget.rolloverTo === k ? 'active' : ''}`} onClick={() => dispatch({ type: 'budget', patch: { rolloverTo: k } })}>{l}</button>
              ))}
            </div>
            <button className="btn btn-sm btn-soft" onClick={() => { dispatch({ type: 'jar', patch: { saved: state.jar.saved + 100 } }); dispatch({ type: 'toast', toast: { text: '🫙 ₹100 into the jar. Future you says thanks!', tone: 'ok' } }) }}>+ ₹100 to jar now</button>
          </div>
        </Section>

        <Section title="Settings">
          <div className="card stack-sm">
            <div>
              <small className="muted">Limit style</small>
              <div className="seg">
                <button className={state.budget.mode === 'soft' ? 'active' : ''} onClick={() => dispatch({ type: 'budget', patch: { mode: 'soft' } })}>🔔 Soft</button>
                <button className={state.budget.mode === 'hard' ? 'active' : ''} onClick={() => dispatch({ type: 'budget', patch: { mode: 'hard' } })}>🛑 Hard</button>
              </div>
              <small className="muted">{state.budget.mode === 'soft' ? 'Heads-ups at 50%, 80% and 100%. Never blocks.' : 'Checkout pauses when over, with swap, group, borrow, cool-off or ask options.'}</small>
            </div>
            <label className="field"><span>Monthly budget · {inr(state.budget.monthly)}</span><input type="range" min={2000} max={15000} step={250} value={state.budget.monthly} onChange={(e) => dispatch({ type: 'budget', patch: { monthly: +e.target.value } })} /></label>
            <div className="row-between"><span>Smart nudges (max 2/day)</span><Toggle on={state.nudges} label="Smart nudges" onChange={(v) => dispatch({ type: 'set', patch: { nudges: v } })} /></div>
            {state.parent.linked ? (
              <div className="row-between"><span>Share item details with {state.parent.name}<br /><small className="muted">Off = weekly totals only</small></span><Toggle on={state.parent.shareDetails} label="Share item details" onChange={(v) => { dispatch({ type: 'parent', patch: { shareDetails: v } }); dispatch({ type: 'toast', toast: { text: v ? `${state.parent.name} can now see item details` : `${state.parent.name} sees totals only. They'll be told sharing changed, not why.` } }) }} /></div>
            ) : (
              <button className="btn btn-sm btn-outline" onClick={() => dispatch({ type: 'parent', patch: { linked: true } })}>👪 Link a parent</button>
            )}
            <small className="muted">Borrows used this month: {state.borrowsUsed}/2</small>
          </div>
        </Section>
      </div>

      <Section title="Recent activity">
        <div className="card">
          {recent.map((t) => {
            const c = CATS.find((x) => x.id === t.cat)
            const d = new Date(t.date)
            return (
              <div key={t.id} className="txn">
                <span className="txn-icon" style={{ background: c?.color }}>{t.source === 'gift' ? '🎁' : c?.emoji}</span>
                <div><strong>{t.label}</strong><small className="muted">{d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })} · {t.source === 'gift' ? 'Gift, not counted' : c?.label}</small></div>
                <b className={t.source === 'gift' ? 'muted' : ''}>{t.amount ? inr(t.amount) : 'Pass'}</b>
              </div>
            )
          })}
        </div>
      </Section>

      <Sheet open={move} onClose={() => setMove(false)} title="Move money between categories">
        <div className="stack">
          <div className="grid-2">
            <label className="field"><span>From</span><select value={from} onChange={(e) => setFrom(e.target.value)}>{CATS.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label} ({inr(b.cats[c.id].left)} left)</option>)}</select></label>
            <label className="field"><span>To</span><select value={to} onChange={(e) => setTo(e.target.value)}>{CATS.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}</select></label>
          </div>
          <label className="field"><span>Amount · {inr(amt)}</span><input type="range" min={50} max={1000} step={50} value={amt} onChange={(e) => setAmt(+e.target.value)} /></label>
          <button className="btn btn-primary" disabled={from === to} onClick={doMove}>Move {inr(amt)}</button>
        </div>
      </Sheet>

      <Sheet open={wrapped} onClose={() => setWrapped(false)} title="">
        <div className="wrapped">
          <small>CAMPUSKART WRAPPED · {new Date().toLocaleDateString('en-IN', { month: 'long' }).toUpperCase()}</small>
          <h2>{state.profile.name}, you ate <span>{b.meals}</span> meals</h2>
          <div className="wrapped-grid">
            <div><strong>{inr(b.saved)}</strong><span>saved with offers</span></div>
            <div><strong>{state.bestStreak}</strong><span>best streak (days)</span></div>
            <div><strong>{topCats[0].emoji}</strong><span>top: {topCats[0].label}</span></div>
            <div><strong>11:47 pm</strong><span>peak craving hour 🌙</span></div>
          </div>
          <p>You beat <b>72%</b> of Hostel 4 at saving this month 👑</p>
          <button className="btn btn-primary" onClick={() => dispatch({ type: 'toast', toast: { text: '📸 Shared to your story (prototype)' } })}>Share to story</button>
        </div>
      </Sheet>
    </div>
  )
}
