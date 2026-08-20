import { ArrowRight, CalendarDays, Check, ChevronRight, Clock3, Dumbbell, HeartPulse, Play } from 'lucide-react'
import { Monster } from '../components/Monster'
import { TrainingCycleCard } from '../components/TrainingCycleCard'
import { encouragements } from '../data/defaults'
import { useAppStore } from '../store/AppStore'
import type { CardioPrescription, CardioType } from '../types'
import { isDateInWeek, localDateKey, weekKey } from '../utils/date'

const cardioLabels:Record<CardioType,string>={'incline-walk':'坡度走',bike:'单车',elliptical:'椭圆机','stair-climber':'爬楼机',rower:'划船机',custom:'自定义有氧'}

export function TodayScreen({ onStart, onStartCardio, onOpenPlan }: { onStart:(id:string)=>void; onStartCardio:(cardio:CardioPrescription)=>void; onOpenPlan:()=>void }) {
  const { state,effectiveSchedule } = useAppStore()
  const now = new Date()
  const today=localDateKey(now)
  const thisWeek=weekKey(now)
  const daySchedule=effectiveSchedule.days.find((item)=>item.day===now.getDay())!
  const todayPlan=state.plans.find((plan)=>plan.id===daySchedule.strengthPlanId)
  const weeklyStrengthIds=new Set(effectiveSchedule.days.flatMap((item)=>item.strengthPlanId?[item.strengthPlanId]:[]))
  const completedStrengthIds=new Set(state.sessions.filter((item)=>item.status==='completed'&&isDateInWeek(item.date,thisWeek)).map((item)=>item.planId))
  const strengthDone=[...weeklyStrengthIds].filter((id)=>completedStrengthIds.has(id)).length
  const completedCardio=state.cardioSessions.filter((item)=>item.status==='completed'&&isDateInWeek(item.date,thisWeek))
  const cardioGoal=Math.max(2,effectiveSchedule.days.reduce((count,item)=>count+item.cardio.length,0))
  const line = encouragements[now.getDate() % encouragements.length]
  const todayStrengthDone = todayPlan?state.sessions.some((item)=>item.date===today&&item.planId===todayPlan.id&&item.status==='completed'):false
  const todayCardioIds=new Set(state.cardioSessions.filter((item)=>item.date===today&&item.status==='completed').map((item)=>item.prescriptionId))
  const allTodayDone=(!todayPlan||todayStrengthDone)&&daySchedule.cardio.every((item)=>todayCardioIds.has(item.id))
  return <main className="screen today-screen">
    <header className="home-header"><div><p className="date-label">{now.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'})}</p><h1>练一下 <span>♡</span></h1><p className="muted">{line}</p></div><div className="avatar-mini"><Monster mood={allTodayDone?'celebrate':todayPlan?'ready':'rest'} size={74}/></div></header>

    {state.activeSession && <button className="resume-card" onClick={() => onStart(state.activeSession!.planId)}><span><i>力量训练进行中</i><strong>{state.activeSession.planName}</strong></span><span>继续记录 <ArrowRight size={17}/></span></button>}
    {state.activeCardioSession && <button className="resume-card cardio-resume" onClick={()=>onStartCardio({id:state.activeCardioSession!.prescriptionId,type:state.activeCardioSession!.type,customName:state.activeCardioSession!.customName,durationMinutes:state.activeCardioSession!.targetMinutes,intensity:state.activeCardioSession!.intensity,timing:state.activeCardioSession!.timing})}><span><i>有氧计时进行中</i><strong>{state.activeCardioSession.customName||cardioLabels[state.activeCardioSession.type]}</strong></span><span>继续计时 <ArrowRight size={17}/></span></button>}

    <TrainingCycleCard/>

    <section className="section-block"><div className="section-title"><div><p className="eyebrow">WEEKLY RHYTHM</p><h2>本周进度</h2></div><button className="text-button" onClick={onOpenPlan}>调整排期 <ChevronRight size={16}/></button></div>
      <div className="dual-progress"><div><span><Dumbbell size={16}/>力量训练</span><strong>{strengthDone} / {weeklyStrengthIds.size}</strong><div className="progress-track"><i style={{width:`${strengthDone/weeklyStrengthIds.size*100}%`}}/></div></div><div><span><HeartPulse size={16}/>有氧计划</span><strong>{Math.min(completedCardio.length,cardioGoal)} / {cardioGoal}</strong><div className="progress-track cardio"><i style={{width:`${Math.min(100,completedCardio.length/cardioGoal*100)}%`}}/></div></div></div>
      {strengthDone>=weeklyStrengthIds.size&&completedCardio.length>=cardioGoal&&<div className="mission-complete"><span>🎉</span><div><strong>本周任务完成</strong><p>力量和有氧都认真完成啦。</p></div></div>}
    </section>

    <section className="section-block"><div className="section-title"><div><p className="eyebrow">TODAY'S PLAN</p><h2>今日训练</h2></div><button className="text-button" onClick={onOpenPlan}>本周计划 <ChevronRight size={16}/></button></div>
      {todayPlan ? <div className="workout-hero">
        <div className="hero-top"><span className="workout-emoji">{todayPlan.emoji}</span><div><span className="split-chip">今日主练 · {todayPlan.splitLabel??todayPlan.name}</span><h3>{todayPlan.name}</h3><p>{todayPlan.focus}</p></div>{todayStrengthDone&&<span className="done-tag"><Check size={13}/>已完成</span>}</div>
        <div className="workout-meta"><span><Dumbbell size={16}/>{todayPlan.exercises.length} 个动作 · {todayPlan.exercises.reduce((sum,item)=>sum+item.sets,0)} 组</span><span><Clock3 size={16}/>{todayPlan.estimatedMinutes} min</span></div>
        <button className="primary-button" onClick={() => onStart(todayPlan.id)}>{todayStrengthDone?'再练一次':'开始力量训练'}<ArrowRight size={19}/></button>
      </div> : <div className="rest-card"><div><h3>🌙 今天不练力量</h3><p>{daySchedule.cardio.length?'安排了低强度有氧，给身体一点轻松的活动。':'完全休息，恢复也是训练的一部分。'}</p></div><Monster mood="rest" size={112}/><div className="rest-options"><span>🚶🏻 散步</span><span>🧘🏻 拉伸</span><span>☁️ 好好恢复</span></div></div>}
      {daySchedule.cardio.map((cardio)=>{const done=todayCardioIds.has(cardio.id);const waiting=cardio.timing==='post-strength'&&todayPlan&&!todayStrengthDone;return <article className={`today-cardio ${done?'done':''}`} key={cardio.id}><span className="cardio-icon"><HeartPulse/></span><div><p className="eyebrow">{cardio.timing==='post-strength'?'力量训练后':'今日有氧'}</p><h3>{cardio.customName||cardioLabels[cardio.type]}</h3><p>{cardio.durationMinutes} 分钟 · {cardio.intensity==='low'?'低强度':'中等强度'}</p></div>{done?<span className="cardio-done"><Check/>完成</span>:<button disabled={!!waiting} onClick={()=>onStartCardio(cardio)}>{waiting?'完成力量后开始':<><Play size={15} fill="currentColor"/>开始</>}</button>}</article>})}
    </section>
    <section className="quote-card"><CalendarDays size={20}/><p>训练日可以随时交换；选择“仅本周”不会改变以后的固定安排。</p></section>
  </main>
}
