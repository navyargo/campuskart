import { useStore, inr } from '../store.jsx'
import { VENDORS, MENU } from '../data.js'
import { Bar, Section, navigate } from '../components/ui.jsx'

const PACKS = [
  { id: 'lite', name: 'Lite', meals: 20, price: 1899, note: '₹95/meal' },
  { id: 'regular', name: 'Regular', meals: 40, price: 3599, note: '₹90/meal · best value' },
  { id: 'topup', name: 'Top-up', meals: 10, price: 999, note: 'Mid-month refill' },
]

// Tiny decorative QR-like grid (not a real QR code).
function FakeQR({ seed = 7 }) {
  let s = seed
  const cells = Array.from({ length: 121 }, () => ((s = (s * 9301 + 49297) % 233280) / 233280) > 0.5)
  return <div className="qr" aria-label="Pass QR code (demo)">{cells.map((on, i) => <i key={i} className={on ? 'on' : ''} />)}</div>
}

export default function Pass() {
  const { state, dispatch } = useStore()
  const m = state.messflex

  const buy = (p) => {
    dispatch({ type: 'set', patch: { messflex: { ...m, meals: m.meals + p.meals, total: m.total + p.meals } } })
    dispatch({ type: 'txn', txn: { cat: 'food', amount: p.price, label: `MessFlex ${p.name} pass (${p.meals} meals)`, fees: { delivery: 0, platform: 0, packaging: 0 }, saved: p.meals * 99 - p.price } })
    dispatch({ type: 'toast', toast: { text: `🎫 ${p.meals} meals added. Counted in your budget now, so meals later feel free.`, tone: 'ok' } })
  }

  return (
    <div className="stack-lg">
      <div className="page-head"><div><h1>MessFlex Pass</h1><p className="muted">One prepaid pass for {Object.keys(VENDORS).length} canteens, dhabas and cloud kitchens near campus. Use it as an alternative or top-up to the hostel mess.</p></div></div>
      <div className="pass-card">
        <div>
          <small>MESSFLEX PASS · {state.profile.name.toUpperCase()}</small>
          <strong className="pass-meals">{m.meals}<span> / {m.total} meals left</span></strong>
          <Bar pct={m.meals / Math.max(1, m.total)} color="#fff" />
          <small>Valid till end of semester · Dine-in by QR or delivery</small>
        </div>
        <FakeQR />
      </div>
      <Section title="Top up">
        <div className="grid-3">
          {PACKS.map((p) => (
            <div key={p.id} className={`card pack ${p.id === 'regular' ? 'featured' : ''}`}>
              <strong>{p.name}</strong>
              <div className="pack-price">{inr(p.price)}</div>
              <small className="muted">{p.meals} meals · {p.note}</small>
              <button className="btn btn-primary btn-sm" onClick={() => buy(p)}>Buy</button>
            </div>
          ))}
        </div>
        <p className="hint">🧮 The pass counts toward your Food budget when you buy it (pre-committed spend), not each time you eat.</p>
      </Section>
      <Section title="Partner eateries">
        <div className="grid-2">
          {Object.entries(VENDORS).map(([id, v]) => (
            <div key={id} className="card vendor">
              <div><strong>{v.name}</strong><small className="muted">★ {v.rating} {v.verified && '· ✓ Kitchen Verified'} · {MENU.filter((x) => x.vendor === id && x.price === 99).length} ₹99 meals</small></div>
              <button className="btn btn-sm btn-soft" onClick={() => navigate('/food')}>Menu</button>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
