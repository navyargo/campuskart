import { useState } from 'react'
import { useStore, inr, CATS } from '../store.jsx'
import { CAMPUS } from '../data.js'
import { navigate } from '../components/ui.jsx'

const GOALS = ['New laptop 💻', 'Goa trip 🏖️', 'New phone 📱', 'Diwali shopping 🪔', 'Just a cushion 🛟']

export default function Onboarding() {
  const { state, dispatch } = useStore()
  const [step, setStep] = useState(0)
  const [name, setName] = useState(state.profile.name)
  const [room, setRoom] = useState(state.profile.room)
  const [monthly, setMonthly] = useState(state.budget.monthly)
  const [split, setSplit] = useState(state.budget.split)
  const [mode, setMode] = useState(state.budget.mode)
  const [linkParent, setLinkParent] = useState(true)
  const [goal, setGoal] = useState(GOALS[0])

  const total = Object.values(split).reduce((s, v) => s + v, 0)
  const setCat = (k, v) => setSplit({ ...split, [k]: v })

  const finish = () => {
    dispatch({ type: 'set', patch: { onboarded: true, profile: { name: name || 'Student', room } } })
    dispatch({ type: 'budget', patch: { monthly, split, mode } })
    dispatch({ type: 'parent', patch: { linked: linkParent } })
    dispatch({ type: 'jar', patch: { goal } })
    dispatch({ type: 'toast', toast: { text: '🎉 Your first ₹99 meal is ₹49. Enjoy!', tone: 'ok' } })
    navigate('/')
  }

  const steps = [
    {
      title: 'Welcome to CampusKart 👋',
      sub: 'Food, essentials and care packages, delivered to your hostel gate. Plus a budget that has your back.',
      body: (
        <div className="stack">
          <label className="field"><span>Your name</span><input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field"><span>College</span><select defaultValue={CAMPUS.college}><option>{CAMPUS.college}</option><option>Delhi University · North Campus</option><option>VIT Vellore</option><option>Christ University, Bengaluru</option></select></label>
          <label className="field"><span>Hostel / PG · Block</span><select defaultValue={CAMPUS.hostel}><option>{CAMPUS.hostel}</option><option>Hostel 4 (Girls) · Block A</option><option>Sai Krupa PG · Floor 2</option></select></label>
          <label className="field"><span>Room</span><input value={room} onChange={(e) => setRoom(e.target.value)} /></label>
          <p className="hint">📍 No free-text addresses. Every order goes to a gate point, locker or ambassador, so riders never get stuck at the gate.</p>
        </div>
      ),
    },
    {
      title: 'How much do you get each month?',
      sub: 'Your food + essentials money. We never share this with anyone.',
      body: (
        <div className="stack">
          <div className="big-amount">{inr(monthly)}</div>
          <input type="range" min={2000} max={15000} step={250} value={monthly} onChange={(e) => setMonthly(+e.target.value)} aria-label="Monthly allowance" />
          <div className="row-between muted small"><span>₹2,000</span><span>₹15,000</span></div>
          <p className="hint">💡 Most students at your college spend about <b>₹4,800</b>/month. That's about <b>{inr(monthly / 30)}/day</b> for you.</p>
        </div>
      ),
    },
    {
      title: 'Where does it usually go?',
      sub: 'Our suggested split. Drag to make it yours.',
      body: (
        <div className="stack">
          {CATS.map((c) => (
            <div key={c.id} className="split-row">
              <div className="row-between"><span>{c.emoji} {c.label}</span><b>{split[c.id]}% · {inr((monthly * split[c.id]) / 100)}</b></div>
              <input type="range" min={0} max={90} value={split[c.id]} onChange={(e) => setCat(c.id, +e.target.value)} style={{ accentColor: c.color }} aria-label={c.label} />
            </div>
          ))}
          <p className={`hint ${total !== 100 ? 'warn' : ''}`}>{total === 100 ? '✅ Adds up to 100%' : `Adds up to ${total}%. Adjust to reach 100%.`}</p>
        </div>
      ),
      disabled: total !== 100,
    },
    {
      title: 'How should we remind you?',
      sub: 'You can switch any time.',
      body: (
        <div className="choice-grid">
          <button className={`choice ${mode === 'soft' ? 'active' : ''}`} onClick={() => setMode('soft')}>
            <span className="choice-emoji">🔔</span><strong>Soft limit</strong><span>“Just keep me posted.” Friendly heads-ups at 50%, 80% and 100%.</span>
          </button>
          <button className={`choice ${mode === 'hard' ? 'active' : ''}`} onClick={() => setMode('hard')}>
            <span className="choice-emoji">🛑</span><strong>Hard limit</strong><span>“Stop me before I overspend.” Checkout pauses and offers a cheaper swap, a borrow or a 10-min cool-off.</span>
          </button>
        </div>
      ),
    },
    {
      title: 'Link a parent? (optional)',
      sub: 'They can load your allowance and send care packages.',
      body: (
        <div className="stack">
          <div className="choice-grid">
            <button className={`choice ${linkParent ? 'active' : ''}`} onClick={() => setLinkParent(true)}><span className="choice-emoji">👪</span><strong>Invite via WhatsApp</strong><span>We'll send a link. No app download needed.</span></button>
            <button className={`choice ${!linkParent ? 'active' : ''}`} onClick={() => setLinkParent(false)}><span className="choice-emoji">🙅</span><strong>Skip for now</strong><span>You can link later from Budget settings.</span></button>
          </div>
          <div className="privacy-card">🔒 <b>What they'll see:</b> weekly totals and an on-track badge. <b>Not</b> what you ordered or when, unless you turn on “Share details”.</div>
        </div>
      ),
    },
    {
      title: 'Saving for something?',
      sub: 'Unspent budget can roll into your Savings Jar.',
      body: (
        <div className="chip-wrap">
          {GOALS.map((g) => <button key={g} className={`chip ${goal === g ? 'active' : ''}`} onClick={() => setGoal(g)}>{g}</button>)}
        </div>
      ),
    },
  ]
  const s = steps[step]
  const last = step === steps.length - 1

  return (
    <div className="onboard">
      <div className="onboard-card">
        <div className="progress-dots">{steps.map((_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
        <h1>{s.title}</h1>
        <p className="muted">{s.sub}</p>
        <div className="onboard-body">{s.body}</div>
        <div className="row-between">
          {step > 0 ? <button className="btn btn-ghost" onClick={() => setStep(step - 1)}>Back</button> : <button className="btn btn-ghost" onClick={finish}>Skip setup</button>}
          <button className="btn btn-primary" disabled={s.disabled} onClick={() => (last ? finish() : setStep(step + 1))}>{last ? "Let's go 🚀" : 'Continue'}</button>
        </div>
      </div>
    </div>
  )
}
