import { useMemo, useState } from 'react'
import { Activity, CalendarDays, ChevronRight, Clock3, Dumbbell, HeartPulse, TrendingUp } from 'lucide-react'
import { exerciseMap } from '../data/exercises'
import { useAppStore } from '../store/AppStore'
import type { CardioType } from '../types'
import { localDateKey } from '../utils/date'

const trendExerciseIds = ['barbell-hip-thrust','squat','romanian-deadlift','lat-pulldown','seated-row','dumbbell-shoulder-press']
const cardioLabels:Record<CardioType,string>={'incline-walk':'坡度走',bike:'单车',elliptical:'椭圆机','stair-climber':'爬楼机',rower:'划船机',custom:'自定义有氧'}

export function HistoryScreen() {
  const { state } = useAppStore()
  const [selected, setSelected] = useState(trendExerciseIds[0])
  const [openSession, setOpenSession] = useState<string | null>(null)
  const points = useMemo(() => [...state.sessions].reverse().flatMap((session) => {
    const exercise = session.exercises.find((item)=>item.exerciseId===selected)
    if (!exercise) return []
    const max = Math.max(0,...exercise.sets.filter((s)=>s.completed).map((s)=>s.weight??0))
    return max ? [{date:session.date,value:max}] : []
  }).slice(-8), [selected,state.sessions])
  const max = Math.max(1,...points.map((p)=>p.value)); const min = Math.min(...points.map((p)=>p.value),max)
  const coords = points.map((p,i)=>`${points.length===1?150:18+i*(264/(points.length-1))},${132-((p.value-min)/Math.max(1,max-min))*92}`).join(' ')
  const currentMonth = localDateKey().slice(0,7)
  const calendarDate = new Date()
  const monthStart = new Date(calendarDate.getFullYear(),calendarDate.getMonth(),1)
  const daysInMonth = new Date(calendarDate.getFullYear(),calendarDate.getMonth()+1,0).getDate()
  const allDates=[...state.sessions.map((item)=>item.date),...state.cardioSessions.map((item)=>item.date)]
  const monthCount = new Set(allDates.filter((date)=>date.startsWith(currentMonth))).size
  const trainedDates = new Set(allDates.filter((date)=>date.startsWith(currentMonth)).map((date)=>Number(date.slice(-2))))
  const historyItems=[
    ...state.sessions.map((session)=>({kind:'strength' as const,id:`strength-${session.id}`,date:session.date,sort:session.completedAt??session.startedAt,session})),
    ...state.cardioSessions.map((session)=>({kind:'cardio' as const,id:`cardio-${session.id}`,date:session.date,sort:session.completedAt??session.startedAt,session}))
  ].sort((a,b)=>b.sort.localeCompare(a.sort))
  const openDate = (day:number) => {
    const date=`${currentMonth}-${String(day).padStart(2,'0')}`
    const item=historyItems.find((value)=>value.date===date)
    if(item)setOpenSession(item.id)
  }
  return <main className="screen history-screen">
    <header className="screen-header"><div><p className="eyebrow">TRAINING LOG</p><h1>升级记录</h1><p>力量和有氧，都在替未来的你攒底气。</p></div><div className="month-badge"><strong>{monthCount}</strong><span>本月活动日</span></div></header>
    <section className="calendar-card"><div className="section-title"><div><p className="eyebrow">CALENDAR</p><h2>{calendarDate.toLocaleDateString('zh-CN',{year:'numeric',month:'long'})}</h2></div><span>⭐ 训练日</span></div><div className="calendar-week">{['一','二','三','四','五','六','日'].map((day)=><small key={day}>{day}</small>)}</div><div className="calendar-grid">{Array.from({length:(monthStart.getDay()+6)%7},(_,i)=><i key={`blank-${i}`}/>)}{Array.from({length:daysInMonth},(_,i)=>i+1).map((day)=><button key={day} className={`${trainedDates.has(day)?'trained':''} ${day===calendarDate.getDate()?'today':''}`} onClick={()=>openDate(day)}><span>{day}</span>{trainedDates.has(day)&&<b>⭐</b>}</button>)}</div></section>
    <section className="trend-card"><div className="section-title"><div><p className="eyebrow">PROGRESS</p><h2>力量趋势</h2></div><TrendingUp size={23}/></div>
      <select value={selected} onChange={(e)=>setSelected(e.target.value)}>{trendExerciseIds.map((id)=><option value={id} key={id}>{exerciseMap.get(id)?.name}</option>)}</select>
      {points.length ? <><svg className="trend-chart" viewBox="0 0 300 155" aria-label="重量变化折线图"><path d="M18 132H282" stroke="#ded5c8"/><polyline points={coords} fill="none" stroke="#d98989" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>{points.map((p,i)=>{const [x,y]=coords.split(' ')[i].split(',');return <circle key={p.date} cx={x} cy={y} r="5" fill="#f8f3e9" stroke="#d98989" strokeWidth="3"/>})}</svg><div className="trend-summary"><span>{points[0].value}kg</span><b>→</b><strong>{points.at(-1)?.value}kg</strong></div></> : <div className="empty-chart"><Activity size={30}/><p>完成一次这个动作后<br/>这里就会出现你的曲线。</p></div>}
    </section>
    <section className="section-block history-list"><div className="section-title"><div><p className="eyebrow">HISTORY</p><h2>训练历史</h2></div><CalendarDays size={22}/></div>
      {!historyItems.length && <div className="empty-state">⭐<strong>第一颗星星在等你</strong><p>完成力量或有氧后，记录会出现在这里。</p></div>}
      {historyItems.map((item)=>{const open=openSession===item.id;if(item.kind==='cardio'){const session=item.session;return <article className="history-item cardio-history" key={item.id}><button onClick={()=>setOpenSession(open?null:item.id)}><span className="history-star"><HeartPulse size={19}/></span><span><small>{new Date(`${session.date}T12:00:00`).toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'})} · 有氧</small><strong>{session.customName||cardioLabels[session.type]}</strong></span><ChevronRight size={18} className={open?'rotated':''}/></button>{open&&<div className="history-detail"><div className="history-stats"><span><Clock3 size={15}/>{session.durationMinutes} min</span><span><HeartPulse size={15}/>{session.intensity==='low'?'低强度':'中等强度'}</span><span>{session.timing==='post-strength'?'力量后':'独立完成'}</span></div><div className="history-exercise"><strong>计划目标</strong><p>{session.targetMinutes} 分钟 · 实际完成 {session.durationMinutes} 分钟</p></div></div>}</article>}
        const session=item.session;return <article className="history-item" key={item.id}><button onClick={()=>setOpenSession(open?null:item.id)}><span className="history-star">⭐</span><span><small>{new Date(`${session.date}T12:00:00`).toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'short'})} · 力量</small><strong>{session.planName}</strong></span><ChevronRight size={18} className={open?'rotated':''}/></button>{open&&<div className="history-detail"><div className="history-stats"><span><Clock3 size={15}/>{session.durationMinutes} min</span><span><Dumbbell size={15}/>{session.exercises.reduce((n,e)=>n+e.sets.filter(s=>s.completed).length,0)} 组</span><span>{Math.round(session.volume).toLocaleString()} kg</span></div>{session.exercises.map((exercise)=>{const info=exerciseMap.get(exercise.exerciseId);const done=exercise.sets.filter(s=>s.completed);if(!done.length)return null;return <div className="history-exercise" key={exercise.exerciseId}><strong>{info?.name}</strong><p>{done.map((s)=>`${s.weight??0}kg × ${s.reps??0}`).join(' · ')}</p></div>})}</div>}</article>})}
    </section>
  </main>
}
