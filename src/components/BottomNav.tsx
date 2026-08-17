import { CalendarDays, Dumbbell, House, UserRound } from 'lucide-react'

export type Tab = 'today' | 'plan' | 'history' | 'profile'
const items = [
  { id:'today' as const, label:'今天', Icon:House },
  { id:'plan' as const, label:'计划', Icon:Dumbbell },
  { id:'history' as const, label:'记录', Icon:CalendarDays },
  { id:'profile' as const, label:'我的', Icon:UserRound }
]

export function BottomNav({ active, onChange }: { active: Tab; onChange: (tab: Tab) => void }) {
  return <nav className="bottom-nav" aria-label="主要导航">{items.map(({ id, label, Icon }) => (
    <button key={id} className={active === id ? 'active' : ''} onClick={() => onChange(id)}>
      <Icon size={21} strokeWidth={active === id ? 2.5 : 1.8}/><span>{label}</span>
    </button>
  ))}</nav>
}
