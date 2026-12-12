import { useStore, useBudget, inr, allInPrice, isLateNight } from '../store.jsx'
import { MENU, GROUP_ORDERS, MESS_MENU, VENDORS, CAMPUS } from '../data.js'
import { Ring, ItemCard, Section, Toggle, navigate } from '../components/ui.jsx'

export default function Home() {
  const { state, dispatch } = useStore()
  const b = useBudget()
  const late = isLateNight(state)
  const left = Math.max(0, b.todayLeft)
  const fits = (i) => allInPrice(i) <= left
  const meals99 = MENU.filter((m) => m.group === '99' && (late || m.id !== 'n1'))
  const combos = MENU.filter((m) => m.group === 'combo' && (!state.budgetMode || fits(m)))
  const others = MENU.filter((m) => m.group === 'other' && (!state.budgetMode || fits(m)))
  const hidden = state.budgetMode ? MENU.filter((m) => m.group !== '99' && !fits(m)).length : 0
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const nudges = [
    { icon: '👥', text: `${GROUP_ORDERS[0].members + 1} people from Block C are ordering from ${VENDORS[GROUP_ORDERS[0].vendor].name}. Join and save ₹40 in delivery fees.`, cta: 'Join', go: () => joinGroup(GROUP_ORDERS[0]) },
    { icon: '🧀', text: `Mess is serving paneer tonight (rated ${MESS_MENU.today.rating}★). Maybe skip ordering dinner?`, cta: 'See menu', go: () => document.getElementById('mess')?.scrollIntoView({ behavior: 'smooth' }) },
    b.todayLeft > 0 && b.todayLeft < 200
      ? { icon: '💡', text: `You've got ${inr(b.todayLeft)} left today. Here are dinners under ${inr(b.todayLeft)}.`, cta: 'Show', go: () => dispatch({ type: 'set', patch: { budgetMode: true } }) }
      : { icon: '🔥', text: `${state.streak}-day under-budget streak! One more day unlocks a free drink.`, cta: 'Budget', go: () => navigate('/budget') },
  ]

  function joinGroup(g) {
    const item = MENU.find((m) => m.vendor === g.vendor && m.group === '99') || MENU[0]
    dispatch({ type: 'cart/replace', cart: [{ id: item.id, qty: 1 }] })
    dispatch({ type: 'set', patch: { pendingGroup: g } })
    navigate('/checkout')
  }

  return (
    <div className="stack-lg">
      <div className="hero">
        <div className="hero-text">
          <p className="muted">{greet}, {state.profile.name} 👋</p>
          <h1>{b.todayLeft >= 0 ? <>You've got <span className="accent">{inr(b.todayLeft)}</span> for today</> : <>You're {inr(-b.todayLeft)} over today. No stress</>}</h1>
          <p className="muted small">{inr(b.monthLeft)} left this month · {b.daysLeft} days to go · {state.budget.mode === 'hard' ? '🛑 Hard limit' : '🔔 Soft limit'}</p>
          <div className="budget-mode">
            <Toggle on={state.budgetMode} label="Budget Mode" onChange={(v) => dispatch({ type: 'set', patch: { budgetMode: v } })} />
            <div><strong>Budget Mode</strong><small>{state.budgetMode ? `Showing only what fits ${inr(left)} incl. fees` : 'Showing everything'}</small></div>
          </div>
        </div>
        <button className="hero-ring" onClick={() => navigate('/budget')} aria-label="Open budget dashboard">
          <Ring pct={b.dailyLimit ? b.spentToday / b.dailyLimit : 1} label={inr(Math.max(0, b.todayLeft))} sub={`of ${inr(b.dailyLimit)} today`} />
        </button>
      </div>

      {state.nudges && (
        <div className="nudges">
          {nudges.map((n, i) => (
            <div key={i} className="nudge"><span className="nudge-icon">{n.icon}</span><p>{n.text}</p><button className="btn btn-sm btn-soft" onClick={n.go}>{n.cta}</button></div>
          ))}
        </div>
      )}

      <div className="pillars">
        {[['/food', '🍛', 'MessFlex', '₹99 meals'], ['/pass', '🎫', 'My Pass', `${state.messflex.meals} meals left`], ['/fromhome', '🎁', 'FromHome', 'Care packages'], ['/reset', '🧴', 'RoomieReset', 'Semester kit'], ['/movein', '🎒', 'MoveIn', 'Hostel kits']].map(([p, e, t, s]) => (
          <a key={p} href={`#${p}`} className="pillar"><span>{e}</span><strong>{t}</strong><small>{s}</small></a>
        ))}
      </div>

      <Section title="₹99 Meals · ₹0 fees, no minimum order" action={<a href="#/food" className="link">See all</a>}>
        <div className="grid-items">{meals99.slice(0, 4).map((m) => <ItemCard key={m.id} item={m} fits={fits(m)} />)}</div>
      </Section>

      <Section title="Open group orders near you">
        <div className="grid-2">
          {GROUP_ORDERS.map((g) => (
            <div key={g.id} className="card group-card">
              <div className="row-between"><strong>{VENDORS[g.vendor].name}</strong><span className="pill ok">Save ₹{g.saving}</span></div>
              <p className="muted small">Hosted by {g.host} · {g.members} joined · {g.slot} slot</p>
              <div className="row-between"><span className="small">⏱ Locks in {g.locksIn} min</span><button className="btn btn-sm btn-primary" onClick={() => joinGroup(g)}>Join group</button></div>
            </div>
          ))}
        </div>
      </Section>

      {combos.length > 0 && (
        <Section title={state.budgetMode ? `Combos that fit ${inr(left)}` : 'Combos'}>
          <div className="grid-items">{combos.map((m) => <ItemCard key={m.id} item={m} />)}</div>
        </Section>
      )}

      <Section title="Tonight at your mess" action={<span className="muted small">{CAMPUS.hostel}</span>}>
        <div className="card mess-card" id="mess">
          <div><small className="muted">Lunch</small><p>{MESS_MENU.today.lunch}</p></div>
          <div><small className="muted">Dinner</small><p><b>{MESS_MENU.today.dinner}</b></p></div>
          <div className="row-between"><span className="pill ok">★ {MESS_MENU.today.rating} by your hostel</span><span className="muted small">Tomorrow's dinner is rated {MESS_MENU.tomorrow.rating}★. We'll suggest a ₹99 backup 😉</span></div>
        </div>
      </Section>

      {others.length > 0 && (
        <Section title="Treats & snacks">
          <div className="grid-items">{others.map((m) => <ItemCard key={m.id} item={m} />)}</div>
        </Section>
      )}
      {hidden > 0 && (
        <p className="hint center">🙈 Budget Mode hid {hidden} item{hidden > 1 ? 's' : ''} over today's budget. <button className="link-btn" onClick={() => dispatch({ type: 'set', patch: { budgetMode: false } })}>Show everything</button></p>
      )}
    </div>
  )
}
