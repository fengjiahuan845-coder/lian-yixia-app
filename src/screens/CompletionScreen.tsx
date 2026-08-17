import { ArrowRight, Clock3, Dumbbell, HeartPulse, Layers3, Play, Trophy } from 'lucide-react'
import { Monster } from '../components/Monster'
import { useAppStore } from '../store/AppStore'

import type { CardioPrescription, CardioType } from '../types'

const cardioLabels:Record<CardioType,string>={'incline-walk':'坡度走',bike:'单车',elliptical:'椭圆机','stair-climber':'爬楼机',rower:'划船机',custom:'自定义有氧'}

export function CompletionScreen({ onDone, onStartCardio }: { onDone:()=>void; onStartCardio:(cardio:CardioPrescription)=>void }) {
  const { state,effectiveSchedule } = useAppStore()
  const session = state.sessions[0]
  if (!session) return <main className="completion-screen"><Monster mood="celebrate"/><h1>训练已保存</h1><button className="primary-button" onClick={onDone}>完成</button></main>
  const workSets = session.exercises.reduce((n,e)=>n+e.sets.filter(s=>s.completed).length,0)
  const completedExercises = session.exercises.filter(e=>e.sets.some(s=>s.completed)).length
  const sessionDay=new Date(`${session.date}T12:00:00`).getDay()
  const postCardio=effectiveSchedule.days.find((item)=>item.day===sessionDay)?.cardio.find((item)=>item.timing==='post-strength')
  const cardioDone=postCardio&&state.cardioSessions.some((item)=>item.date===session.date&&item.prescriptionId===postCardio.id&&item.status==='completed')
  return <main className="completion-screen"><div className="confetti" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div><Monster mood={session.prCount?'pr':'celebrate'} size={180}/><p className="eyebrow">WORKOUT COMPLETE</p><h1>今日训练完成</h1><p className="completion-subtitle">{session.planName}</p>
    <section className="completion-stats"><div><Clock3/><strong>{session.durationMinutes}</strong><span>训练分钟</span></div><div><Dumbbell/><strong>{completedExercises}</strong><span>完成动作</span></div><div><Layers3/><strong>{workSets}</strong><span>工作组</span></div></section>
    <section className="volume-card"><span>本次训练容量</span><strong>{Math.round(session.volume).toLocaleString()} <small>kg</small></strong></section>
    {session.prCount>0&&<section className="pr-card"><div><Trophy size={23}/></div><span><strong>新的纪录！</strong><small>{session.prCount} 个动作刷新了个人纪录</small></span></section>}
    {postCardio&&!cardioDone&&<section className="post-cardio-card"><div><HeartPulse/></div><span><small>接下来</small><strong>{postCardio.customName||cardioLabels[postCardio.type]} · {postCardio.durationMinutes} 分钟</strong></span><button onClick={()=>onStartCardio(postCardio)}><Play size={14} fill="currentColor"/>现在开始</button></section>}
    <p className="completion-quote">今天也有认真变强 ♡</p><button className="primary-button completion-done" onClick={onDone}>{postCardio&&!cardioDone?'稍后再做':'完成'} <ArrowRight size={18}/></button>
  </main>
}
