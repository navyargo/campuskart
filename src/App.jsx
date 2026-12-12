import { useEffect, useState } from 'react'
import { useStore, useBudget, inr, priceCart, isLateNight } from './store.jsx'
import { Toast, navigate, Toggle } from './components/ui.jsx'
import Onboarding from './screens/Onboarding.jsx'
import Home from './screens/Home.jsx'
import Food from './screens/Food.jsx'
import Checkout from './screens/Checkout.jsx'
import Budget from './screens/Budget.jsx'
import Pass from './screens/Pass.jsx'
import FromHome from './screens/FromHome.jsx'
import Reset from './screens/Reset.jsx'
import MoveIn from './screens/MoveIn.jsx'
import Parent from './screens/Parent.jsx'

const STUDENT_NAV = [
  { path: '/', label: 'Home', icon: '🏠' },
  { path: '/food', label: 'MessFlex', icon: '🍛' },
  { path: '/budget', label: 'Budget', icon: '💰' },
  { path: '/fromhome', label: 'FromHome', icon: '🎁' },
  { path: '/reset', label: 'Reset', icon: '🧴' },
]
const EXTRA_NAV = [
  { path: '/pass', label: 'MessFlex Pass', icon: '🎫' },
  { path: '/movein', label: 'MoveIn', icon: '🎒' },
]
const PARENT_NAV = [
  { path: '/parent', label: 'Overview', icon: '👪' },
  { path: '/fromhome', label: 'Send a box', icon: '🎁' },
]

function useHashRoute() {
  const get = () => window.location.hash.replace(/^#/, '') || '/'
  const [route, setRoute] = useState(get)
  useEffect(() => {
    const on = () => { setRoute(get()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export default function App() {
  const { state, dispatch } = useStore()
  const route = useHashRoute()
  const b = useBudget()

  if (!state.onboarded) return <><Onboarding /><Toast /></>

  const parent = state.role === 'parent'
  const nav = parent ? PARENT_NAV : STUDENT_NAV
  const screens = {
    '/': parent ? <Parent /> : <Home />,
    '/food': <Food />,
    '/checkout': <Checkout />,
    '/budget': <Budget />,
    '/pass': <Pass />,
    '/fromhome': <FromHome />,
    '/reset': <Reset />,
    '/movein': <MoveIn />,
    '/parent': <Parent />,
  }
  const screen = screens[route] || screens['/']
  const cart = priceCart(state.cart)
  const cartCount = state.cart.reduce((s, c) => s + c.qty, 0)

  const switchRole = (role) => { dispatch({ type: 'set', patch: { role } }); navigate(role === 'parent' ? '/parent' : '/') }

  return (
    <div className={`shell ${parent ? 'is-parent' : ''}`}>
      <aside className="sidebar">
        <div className="brand"><span className="logo">CK</span><div><strong>CampusKart</strong><small>Hostel life, sorted</small></div></div>
        <div className="role-switch" role="tablist" aria-label="View as">
          <button role="tab" aria-selected={!parent} className={!parent ? 'active' : ''} onClick={() => switchRole('student')}>🎓 Student</button>
          <button role="tab" aria-selected={parent} className={parent ? 'active' : ''} onClick={() => switchRole('parent')}>👪 Parent</button>
        </div>
        <nav className="side-nav">
          {[...nav, ...(parent ? [] : EXTRA_NAV)].map((n) => (
            <a key={n.path + n.label} href={`#${n.path}`} className={route === n.path ? 'active' : ''}><span>{n.icon}</span>{n.label}</a>
          ))}
        </nav>
        {!parent && (
          <div className="side-budget" onClick={() => navigate('/budget')}>
            <small>Left today</small>
            <strong className={b.todayLeft < 0 ? 'neg' : ''}>{inr(b.todayLeft)}</strong>
            <small>{inr(b.monthLeft)} left this month · {b.daysLeft} days</small>
          </div>
        )}
        <div className="demo-box">
          <small className="demo-title">Prototype controls</small>
          <label className="demo-row">🌙 Pretend it's 11 pm <Toggle on={state.demoLateNight} label="Pretend late night" onChange={(v) => dispatch({ type: 'set', patch: { demoLateNight: v } })} /></label>
          <button className="link-btn" onClick={() => { if (confirm('Reset all prototype data and restart onboarding?')) dispatch({ type: 'reset' }) }}>↺ Reset demo data</button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="brand sm"><span className="logo">CK</span><strong>CampusKart</strong></div>
          <div className="role-switch sm">
            <button className={!parent ? 'active' : ''} onClick={() => switchRole('student')}>🎓</button>
            <button className={parent ? 'active' : ''} onClick={() => switchRole('parent')}>👪</button>
          </div>
        </header>
        {isLateNight(state) && !parent && <div className="late-banner">🌙 Late-night mode · orders count toward your Late-night budget</div>}
        <div className="content" key={route}>{screen}</div>
      </main>

      {!parent && cartCount > 0 && route !== '/checkout' && (
        <button className="cart-fab" onClick={() => navigate('/checkout')}>
          <span>{cartCount} item{cartCount > 1 ? 's' : ''} · {inr(cart.total)}</span>
          <span className={cart.total > b.todayLeft ? 'fab-warn' : ''}>{cart.total > b.todayLeft ? `Over today by ${inr(cart.total - b.todayLeft)}` : `${inr(b.todayLeft - cart.total)} left after`} →</span>
        </button>
      )}

      <nav className="bottom-nav">
        {nav.map((n) => (
          <a key={n.path + n.label} href={`#${n.path}`} className={route === n.path || (route === '/' && n.path === '/parent' && parent) ? 'active' : ''}><span>{n.icon}</span>{n.label}</a>
        ))}
      </nav>
      <Toast />
    </div>
  )
}
