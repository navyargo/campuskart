import { useState } from 'react'
import { useStore, inr } from '../store.jsx'
import { MOVEIN_KITS, HOSTEL_RULES, CAMPUS } from '../data.js'
import { Section } from '../components/ui.jsx'

const FROM_HOME = ['Bedsheet + pillow', 'Bucket + mug', 'Study lamp (LED)', 'Lock + keys']

export default function MoveIn() {
  const { dispatch } = useStore()
  const [kit, setKit] = useState('comfort')
  const [bringing, setBringing] = useState(['Lock + keys'])
  const k = MOVEIN_KITS.find((x) => x.id === kit)
  const discount = bringing.length * 120
  const toggle = (i) => setBringing((b) => (b.includes(i) ? b.filter((x) => x !== i) : [...b, i]))

  return (
    <div className="stack-lg">
      <div className="page-head"><div><h1>MoveIn</h1><p className="muted">Hostel essentials matched to {CAMPUS.hostel} rules, packed and waiting at the warden's store-room before you arrive.</p></div></div>
      <div className="card rules">
        <strong>📋 {CAMPUS.hostel} rules we've packed for</strong>
        <div className="chip-wrap">{HOSTEL_RULES.map((r) => <span key={r} className="pill">{r}</span>)}</div>
      </div>
      <div className="grid-3">
        {MOVEIN_KITS.map((x) => (
          <button key={x.id} className={`card kit ${kit === x.id ? 'active' : ''}`} onClick={() => setKit(x.id)}>
            <strong>{x.name}</strong>
            <div className="pack-price">{inr(x.price)}</div>
            <ul>{x.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </button>
        ))}
      </div>
      <Section title="Bringing anything from home?">
        <div className="chip-wrap">{FROM_HOME.map((i) => <button key={i} className={`chip ${bringing.includes(i) ? 'active' : ''}`} onClick={() => toggle(i)}>{bringing.includes(i) ? '✓ ' : ''}{i}</button>)}</div>
        <p className="hint">We remove those from your kit. Roommate tip: <b>Sneha already has an extension board</b>, so you could skip yours.</p>
      </Section>
      <div className="card row-between">
        <div><strong>{k.name} kit</strong><br /><small className="muted">One-time MoveIn budget, kept separate from your monthly budget · pickup OTP at the warden's office</small></div>
        <button className="btn btn-primary" onClick={() => dispatch({ type: 'toast', toast: { text: `🎒 ${k.name} kit booked for delivery before move-in day`, tone: 'ok' } })}>Book · {inr(k.price - discount)}</button>
      </div>
    </div>
  )
}
