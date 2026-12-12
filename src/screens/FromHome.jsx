import { useState } from 'react'
import { useStore, inr } from '../store.jsx'
import { FROMHOME_BOXES, CAMPUS } from '../data.js'
import { Section, Toggle } from '../components/ui.jsx'

const OCCASIONS = ['Exam', 'Birthday', 'Festival', 'Just because']

function suggestedDate() {
  const d = new Date(); d.setDate(d.getDate() + 3)
  return d.toISOString().slice(0, 10)
}

export default function FromHome() {
  const { state, dispatch } = useStore()
  const parent = state.role === 'parent'
  const [occ, setOcc] = useState('Exam')
  const [box, setBox] = useState(null)
  const [date, setDate] = useState(suggestedDate())
  const [slot, setSlot] = useState('7–8 pm')
  const [msg, setMsg] = useState('All the best! 💛')
  const [surprise, setSurprise] = useState(true)

  const schedule = () => {
    const b = FROMHOME_BOXES.find((x) => x.id === box)
    dispatch({ type: 'set', patch: { gifts: [{ id: Math.random().toString(36).slice(2, 8), box: b.name, from: parent ? state.parent.name : 'A friend', date, slot, msg, surprise, price: b.price, status: 'Scheduled' }, ...state.gifts] } })
    dispatch({ type: 'toast', toast: { text: `🎁 ${b.name} scheduled for ${new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${slot}`, tone: 'ok' } })
    setBox(null)
  }

  const visibleGifts = parent ? state.gifts : state.gifts.filter((g) => !g.surprise || g.status === 'Delivered')
  const hiddenCount = state.gifts.length - visibleGifts.length

  return (
    <div className="stack-lg">
      <div className="page-head"><div><h1>FromHome</h1><p className="muted">{parent ? `Send ${state.profile.name} a care package, timed to arrive on the right day.` : 'Care packages from family and friends. Gifts never count against your budget.'}</p></div></div>

      {parent && (
        <div className="card banner-cal">📅 <b>{state.profile.name}'s mid-sem exams start in 4 days</b> (from the college calendar). We suggest delivering the evening before the first paper.</div>
      )}

      <Section title={parent ? 'Pick an occasion' : 'Send something to a friend'}>
        <div className="chip-wrap">{OCCASIONS.map((o) => <button key={o} className={`chip ${occ === o ? 'active' : ''}`} onClick={() => setOcc(o)}>{o}</button>)}</div>
        <div className="grid-3 mt">
          {FROMHOME_BOXES.filter((b) => b.occasion === occ).map((b) => (
            <button key={b.id} className={`card box-card ${box === b.id ? 'active' : ''}`} onClick={() => setBox(b.id)}>
              <span className="box-emoji">{b.emoji}</span>
              <strong>{b.name}</strong>
              <small className="muted">{b.items}</small>
              <b>{inr(b.price)}</b>
            </button>
          ))}
        </div>
      </Section>

      {box && (
        <div className="card stack">
          <h3>Schedule delivery</h3>
          <div className="grid-2">
            <label className="field"><span>Date</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label className="field"><span>Slot</span><select value={slot} onChange={(e) => setSlot(e.target.value)}>{['12–1 pm', '5–6 pm', '7–8 pm', '11:59 pm (ambassador midnight drop)'].map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <label className="field"><span>Message on the card</span><input value={msg} onChange={(e) => setMsg(e.target.value)} /></label>
          <div className="row-between"><span>🤫 Surprise mode<br /><small className="muted">Hidden from their app until it arrives</small></span><Toggle on={surprise} label="Surprise mode" onChange={setSurprise} /></div>
          <p className="hint">📍 Delivered to {CAMPUS.hostel} · locker or ambassador handover · photo confirmation sent to you</p>
          <button className="btn btn-primary" onClick={schedule}>Pay {inr(FROMHOME_BOXES.find((x) => x.id === box).price)} via UPI &amp; schedule</button>
        </div>
      )}

      <Section title={parent ? 'Scheduled & delivered' : 'Gifts for you'}>
        <div className="card">
          {visibleGifts.length === 0 && <p className="muted">Nothing yet.</p>}
          {visibleGifts.map((g) => (
            <div key={g.id} className="txn">
              <span className="txn-icon" style={{ background: 'var(--accent-soft)' }}>🎁</span>
              <div><strong>{g.box}</strong><small className="muted">From {g.from}{g.date && ` · ${new Date(g.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} ${g.slot}`}{g.surprise && parent && ' · 🤫 surprise'}</small></div>
              <span className={`pill ${g.status === 'Delivered' ? 'ok' : ''}`}>{g.status}</span>
            </div>
          ))}
          {!parent && hiddenCount > 0 && <p className="hint">👀 Something's on its way… we can't say more.</p>}
        </div>
      </Section>
    </div>
  )
}
