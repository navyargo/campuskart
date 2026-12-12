import { useEffect } from 'react'
import { useStore, inr, allInPrice } from '../store.jsx'
import { VENDORS } from '../data.js'

export function navigate(path) { window.location.hash = path }

export function Ring({ pct, size = 132, stroke = 12, label, sub, tone }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const p = Math.min(1, Math.max(0, pct))
  const color = tone || (pct >= 1 ? 'var(--danger)' : pct >= 0.8 ? 'var(--warn)' : 'var(--ok)')
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .6s ease, stroke .3s' }} />
      </svg>
      <div className="ring-label"><strong>{label}</strong>{sub && <span>{sub}</span>}</div>
    </div>
  )
}

export function Bar({ pct, color, markers = false }) {
  const p = Math.min(1, Math.max(0, pct))
  const tone = color || (pct >= 1 ? 'var(--danger)' : pct >= 0.8 ? 'var(--warn)' : 'var(--ok)')
  return (
    <div className="bar">
      <div className="bar-fill" style={{ width: `${p * 100}%`, background: tone }} />
      {markers && [0.5, 0.8].map((m) => <i key={m} className="bar-mark" style={{ left: `${m * 100}%` }} />)}
    </div>
  )
}

export function Sheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        {title && <h3 className="sheet-title">{title}</h3>}
        {children}
      </div>
    </div>
  )
}

export function Toast() {
  const { state, dispatch } = useStore()
  useEffect(() => {
    if (!state.toast) return
    const t = setTimeout(() => dispatch({ type: 'toast', toast: null }), 3600)
    return () => clearTimeout(t)
  }, [state.toast, dispatch])
  if (!state.toast) return null
  return <div className={`toast ${state.toast.tone || ''}`} role="status">{state.toast.text}</div>
}

export function Toggle({ on, onChange, label }) {
  return (
    <button type="button" className={`toggle ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}

export function ItemCard({ item, compact, fits = true }) {
  const { state, dispatch } = useStore()
  const qty = state.cart.find((c) => c.id === item.id)?.qty || 0
  const v = VENDORS[item.vendor]
  return (
    <div className={`item ${compact ? 'compact' : ''} ${fits ? '' : 'dim'}`}>
      <div className="item-emoji">{item.emoji}</div>
      <div className="item-body">
        <div className="item-tags">
          <span className={`tag ${item.price === 99 ? 'tag-99' : ''}`}>{item.tag}</span>
          <span className={`veg ${item.veg ? '' : 'nonveg'}`} title={item.veg ? 'Veg' : 'Non-veg'} />
        </div>
        <div className="item-name">{item.name}</div>
        <div className="item-meta">{v.name} · ★ {v.rating}{v.verified && ' · ✓ Verified'}</div>
        <div className="item-price">
          <strong>{inr(item.price)}</strong>
          <span className="muted small">{item.price === 99 ? 'all-in, ₹0 fees' : `${inr(allInPrice(item))} with fees`}</span>
        </div>
      </div>
      <div className="item-action">
        {qty === 0 ? (
          <button className="btn btn-sm btn-outline" onClick={() => dispatch({ type: 'cart/add', id: item.id })}>Add</button>
        ) : (
          <div className="stepper">
            <button aria-label="Remove one" onClick={() => dispatch({ type: 'cart/dec', id: item.id })}>−</button>
            <span>{qty}</span>
            <button aria-label="Add one" onClick={() => dispatch({ type: 'cart/add', id: item.id })}>+</button>
          </div>
        )}
      </div>
    </div>
  )
}

export function Section({ title, action, children }) {
  return (
    <section className="section">
      <div className="section-head"><h2>{title}</h2>{action}</div>
      {children}
    </section>
  )
}

export function Stat({ label, value, sub, tone }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <strong className={`stat-value ${tone || ''}`}>{value}</strong>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  )
}
