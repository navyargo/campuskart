import { useState } from 'react'
import { useStore, useBudget, inr, CATS } from '../store.jsx'
import { Section, Stat, Toggle, navigate } from '../components/ui.jsx'

export default function Parent() {
  const { state, dispatch } = useStore()
  const b = useBudget()
  const p = state.parent
  const [load, setLoad] = useState(1000)

  if (!p.linked) {
    return (
      <div className="empty card">
        <p>👪 {state.profile.name} hasn't linked a parent account yet.</p>
        <p className="muted small">They can invite you from their Budget settings, and you'll get a WhatsApp link.</p>
      </div>
    )
  }

  const pace = b.spentMonth / Math.max(1, b.daysInMonth - b.daysLeft + 1)
  const status = b.monthLeft < 0 ? ['Over', 'warn', '🧭'] : pace * b.daysLeft > b.monthLeft * 1.1 ? ['A bit tight', 'warn', '⚖️'] : ['On track', 'ok', '✅']
  const pending = p.requests.filter((r) => r.status === 'pending')
  const recent = [...state.txns].filter((t) => t.source !== 'gift').sort((a, c) => new Date(c.date) - new Date(a.date)).slice(0, 6)

  const respond = (r, ok) => {
    dispatch({ type: 'parent', patch: { requests: p.requests.map((x) => (x.id === r.id ? { ...x, status: ok ? 'approved' : 'declined' } : x)), wallet: ok ? p.wallet + r.amount : p.wallet } })
    if (ok) dispatch({ type: 'budget', patch: { topup: (state.budget.topup || 0) + r.amount } })
    dispatch({ type: 'toast', toast: { text: ok ? `✅ Sent ${inr(r.amount)} to ${state.profile.name}` : 'Request declined, kindly 💛' } })
  }

  return (
    <div className="stack-lg">
      <div className="page-head"><div><h1>Hi {p.name} 👋</h1><p className="muted">Here's how {state.profile.name}'s week is going.</p></div></div>

      <div className={`card weekly ${status[1]}`}>
        <span className="weekly-icon">{status[2]}</span>
        <div>
          <small className="muted">THIS WEEK</small>
          <h2>{inr(b.weekSpent)} spent · {status[0]}</h2>
          <p className="muted">{b.meals} meals ordered this month · {inr(b.monthLeft)} left for {b.daysLeft} days · {state.streak}-day under-budget streak 🔥</p>
        </div>
      </div>

      {pending.length > 0 && (
        <Section title="Top-up requests">
          {pending.map((r) => (
            <div key={r.id} className="card request">
              <div><strong>🙏 {state.profile.name} asked for {inr(r.amount)}</strong><small className="muted">{p.shareDetails ? `For: ${r.note}` : 'Details private'} · {new Date(r.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</small></div>
              <div className="row gap"><button className="btn btn-sm btn-ghost" onClick={() => respond(r, false)}>Not now</button><button className="btn btn-sm btn-primary" onClick={() => respond(r, true)}>Send {inr(r.amount)}</button></div>
            </div>
          ))}
        </Section>
      )}

      <div className="grid-2">
        <Section title="Where it went (this month)">
          <div className="card stack-sm">
            {CATS.map((c) => {
              const pct = b.spentMonth ? b.cats[c.id].spent / b.spentMonth : 0
              return (
                <div key={c.id} className="fee-row"><span>{c.emoji} {c.label}</span><div className="bar thin"><div className="bar-fill" style={{ width: `${pct * 100}%`, background: c.color }} /></div><b>{Math.round(pct * 100)}%</b></div>
              )
            })}
            <div className="privacy-card small">🔒 {p.shareDetails ? `${state.profile.name} has chosen to share item details with you.` : `You see totals and categories only. ${state.profile.name} can choose to share item details.`}</div>
          </div>
        </Section>

        <Section title="Allowance wallet">
          <div className="card stack-sm">
            <div className="row-between"><Stat label="Wallet balance" value={inr(p.wallet)} /><Stat label="Monthly cap" value={inr(p.cap)} /></div>
            <label className="field"><span>Load money · {inr(load)}</span><input type="range" min={500} max={8000} step={250} value={load} onChange={(e) => setLoad(+e.target.value)} /></label>
            <button className="btn btn-primary" onClick={() => { dispatch({ type: 'parent', patch: { wallet: p.wallet + load } }); dispatch({ type: 'toast', toast: { text: `💸 ${inr(load)} loaded via UPI`, tone: 'ok' } }) }}>Load {inr(load)} via UPI</button>
            <div className="row-between"><span>UPI Autopay on the 1st · {inr(p.autopayAmt)}</span><Toggle on={p.autopay} label="Autopay" onChange={(v) => dispatch({ type: 'parent', patch: { autopay: v } })} /></div>
            <label className="field"><span>Optional monthly cap · {inr(p.cap)}</span><input type="range" min={2000} max={15000} step={500} value={p.cap} onChange={(e) => dispatch({ type: 'parent', patch: { cap: +e.target.value } })} /></label>
            <small className="muted">Caps are always visible to {state.profile.name}. We don't do hidden controls.</small>
          </div>
        </Section>
      </div>

      {p.shareDetails && (
        <Section title="Recent orders (shared by your child)">
          <div className="card">
            {recent.map((t) => <div key={t.id} className="line small"><span>{t.label}</span><span>{t.amount ? inr(t.amount) : 'Pass'}</span></div>)}
          </div>
        </Section>
      )}

      <div className="card row-between">
        <div><strong>🎁 Send a care package</strong><br /><small className="muted">Exam boxes, birthday cakes, festival sweets, ghar ka khana</small></div>
        <button className="btn btn-primary" onClick={() => navigate('/fromhome')}>Send a box</button>
      </div>
    </div>
  )
}
