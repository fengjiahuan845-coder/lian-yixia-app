import { useState } from 'react'
import { CalendarClock, ChevronDown, ChevronUp, HeartPulse, Minus, Play, Plus, Trash2, X } from 'lucide-react'
import { TrainingCycleCard } from '../components/TrainingCycleCard'
import { dayNames } from '../data/defaults'
import { exerciseMap, exercises } from '../data/exercises'
import { useAppStore } from '../store/AppStore'
import type { CardioPrescription, CardioType, WeeklySchedule } from '../types'

const cardioLabels: Record<CardioType,string> = {
  'incline-walk':'坡度走', bike:'单车', elliptical:'椭圆机', 'stair-climber':'爬楼机', rower:'划船机', custom:'自定义'
}

const clone = (schedule:WeeklySchedule) => JSON.parse(JSON.stringify(schedule)) as WeeklySchedule

function ScheduleEditor({ onClose }: { onClose:()=>void }) {
  const { state, effectiveSchedule, saveWeeklySchedule } = useAppStore()
  const [draft,setDraft] = useState(()=>clone(effectiveSchedule))
  const strengthIds = draft.days.map((item)=>item.strengthPlanId).filter(Boolean) as string[]
  const cardioCount = draft.days.reduce((count,item)=>count+item.cardio.length,0)
  const errors = [
    strengthIds.length!==5?'需要安排 5 次力量训练':'',
    new Set(strengthIds).size!==5?'每套力量模板每周只能出现一次':'',
    draft.days.filter((item)=>!item.strengthPlanId).length!==2?'需要保留 2 个力量休息日':'',
    cardioCount<2?'每周至少安排 2 次有氧':'',
  ].filter(Boolean)
  const updateDay = (day:number, updater:(current:WeeklySchedule['days'][number])=>WeeklySchedule['days'][number]) => setDraft((current)=>({
    days:current.days.map((item)=>item.day===day?updater(item):item)
  }))
  const moveStrength = (day:number, nextId:string|null) => setDraft((current)=>{
    const target=current.days.find((item)=>item.day===day)!
    const currentId=target.strengthPlanId
    const occupied=nextId?current.days.find((item)=>item.strengthPlanId===nextId):undefined
    return {days:current.days.map((item)=>{
      if(item.day===day) return {...item,strengthPlanId:nextId,cardio:item.cardio.map((cardio)=>({...cardio,timing:nextId?cardio.timing:'standalone'}))}
      if(occupied&&item.day===occupied.day) return {...item,strengthPlanId:currentId,cardio:item.cardio.map((cardio)=>({...cardio,timing:currentId?cardio.timing:'standalone'}))}
      return item
    })}
  })
  const toggleCardio = (day:number) => updateDay(day,(current)=>current.cardio.length?{...current,cardio:[]}:{
    ...current,cardio:[{id:`cardio-day-${day}`,type:'incline-walk',durationMinutes:20,intensity:'low',timing:current.strengthPlanId?'post-strength':'standalone'}]
  })
  const updateCardio = (day:number,patch:Partial<CardioPrescription>) => updateDay(day,(current)=>({...current,cardio:current.cardio.map((item,index)=>index?item:{...item,...patch})}))
  const save = (scope:'week'|'recurring') => { if(errors.length)return; saveWeeklySchedule(draft,scope); onClose() }
  return <div className="modal-backdrop schedule-backdrop"><section className="schedule-editor">
    <header><div><p className="eyebrow">WEEKLY SCHEDULE</p><h2>调整一周安排</h2><p>移动训练模板，安排力量后的有氧或恢复日有氧。</p></div><button className="modal-x" onClick={onClose}><X/></button></header>
    <div className="schedule-editor-list">{[1,2,3,4,5,6,0].map((day)=>{const item=draft.days.find((value)=>value.day===day)!;const cardio=item.cardio[0];return <article className={`schedule-edit-day ${item.strengthPlanId?'strength':'rest'}`} key={day}>
      <div className="schedule-edit-head"><span>{dayNames[day]}</span><select value={item.strengthPlanId??''} onChange={(e)=>moveStrength(day,e.target.value||null)}><option value="">🌙 力量休息</option>{state.plans.map((plan)=><option value={plan.id} key={plan.id}>{plan.emoji} {plan.name}</option>)}</select></div>
      <button className={`cardio-toggle ${cardio?'active':''}`} onClick={()=>toggleCardio(day)}><HeartPulse size={16}/>{cardio?'已安排有氧':'添加有氧'}<i>{cardio?'✓':'+'}</i></button>
      {cardio&&<div className="cardio-fields"><label>项目<select value={cardio.type} onChange={(e)=>updateCardio(day,{type:e.target.value as CardioType})}>{Object.entries(cardioLabels).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><label>时间<input type="number" inputMode="numeric" min="10" max="60" step="5" value={cardio.durationMinutes} onChange={(e)=>updateCardio(day,{durationMinutes:Math.max(10,Math.min(60,Number(e.target.value)))})}/><span>分钟</span></label><label>强度<select value={cardio.intensity} onChange={(e)=>updateCardio(day,{intensity:e.target.value as 'low'|'moderate'})}><option value="low">低强度</option><option value="moderate">中等强度</option></select></label>{item.strengthPlanId&&<label>时机<select value={cardio.timing} onChange={(e)=>updateCardio(day,{timing:e.target.value as 'standalone'|'post-strength'})}><option value="post-strength">力量训练后</option><option value="standalone">分开完成</option></select></label>}{cardio.type==='custom'&&<label className="full">名称<input type="text" value={cardio.customName??''} placeholder="例如：跳舞" onChange={(e)=>updateCardio(day,{customName:e.target.value})}/></label>}</div>}
    </article>})}</div>
    <div className={`schedule-validation ${errors.length?'invalid':'valid'}`}>{errors.length?errors.map((error)=><p key={error}>• {error}</p>):<p>✓ 5 次力量 · 2 个力量休息日 · {cardioCount} 次有氧</p>}</div>
    <div className="schedule-save-actions"><button className="soft-button" disabled={!!errors.length} onClick={()=>save('week')}>仅本周</button><button className="primary-button" disabled={!!errors.length} onClick={()=>save('recurring')}>以后每周</button></div>
  </section></div>
}

export function PlanScreen({ onStart }: { onStart:(id:string)=>void }) {
  const { state, effectiveSchedule, currentCycleWeek, updatePlanExercise, removePlanExercise, addPlanExercise } = useAppStore()
  const [expanded, setExpanded] = useState<string | null>(effectiveSchedule.days.find((p)=>p.strengthPlanId)?.strengthPlanId ?? null)
  const [editing, setEditing] = useState(false)
  const [addingTo, setAddingTo] = useState<string | null>(null)
  const [scheduleOpen,setScheduleOpen] = useState(false)
  const scheduledPlans=[1,2,3,4,5,6,0].flatMap((day)=>{const id=effectiveSchedule.days.find((item)=>item.day===day)?.strengthPlanId;const plan=state.plans.find((item)=>item.id===id);return plan?[{plan,day}]:[]})
  return <main className="screen plan-screen">
    <header className="screen-header plan-hero-header"><div><p className="eyebrow">TRAIN WITH INTENT</p><h1>每周计划</h1><p>5 日均衡分化 · 有计划地变强</p></div><img src={`${import.meta.env.BASE_URL}assets/strength-girl-monster-v2.webp`} alt=""/><button className="soft-button small" onClick={()=>setEditing(!editing)}>{editing?'完成':'编辑动作'}</button></header>
    <TrainingCycleCard detailed/>
    <button className="schedule-entry" onClick={()=>setScheduleOpen(true)}><span><CalendarClock size={21}/></span><div><strong>调整一周安排</strong><small>5 次力量 · 2 次有氧 · 支持仅本周</small></div><ChevronDown size={18}/></button>
    <section className="program-balance-note"><span>进阶训练量</span><strong>每次 5–6 个动作 · 16–17 个工作组</strong><small>复合动作 6–10 次 · 辅助动作 8–12 次 · 孤立动作 12–20 次</small></section>
    <div className="week-strip">{[1,2,3,4,5,6,0].map((day)=>{const item=effectiveSchedule.days.find((value)=>value.day===day)!;const plan=state.plans.find((value)=>value.id===item.strengthPlanId);return <div key={day} className={plan?'has-plan':'is-rest'}><small>{dayNames[day].slice(1)}</small><span>{plan?.emoji??'🌙'}</span>{item.cardio.length>0&&<i>♥</i>}</div>})}</div>
    <div className="week-plan-list">{scheduledPlans.map(({plan,day}) => {
      const open = expanded===plan.id
      const totalSets = plan.exercises.reduce((sum,item)=>sum+item.sets,0)
      return <article className="day-plan" key={plan.id}>
        <button className="day-plan-head" onClick={()=>setExpanded(open?null:plan.id)}><span className="day-pill">{dayNames[day]}</span><span className="day-icon">{plan.emoji}</span><span><strong>{plan.name}</strong><span className="plan-muscle-tags">{(plan.primaryGroups??[]).map((group)=><i key={group}>{group}</i>)}</span><small>{plan.exercises.length} 个动作 · {totalSets} 个工作组 · {plan.estimatedMinutes} min</small></span>{open?<ChevronUp size={18}/>:<ChevronDown size={18}/>}</button>
        {open && <div className="day-plan-body">
          {plan.exercises.map((item,index) => { const info=exerciseMap.get(item.exerciseId); const target=currentCycleWeek.exerciseTargets.find((value)=>value.planId===plan.id&&value.exerciseId===item.exerciseId); return <div className="plan-exercise" key={`${item.exerciseId}-${index}`}><span>{index+1}</span><div><strong>{info?.name}</strong>{editing?<button className="rep-edit" onClick={()=>{const value=prompt('输入次数区间，例如 8–10',item.repRange);if(value?.trim())updatePlanExercise(plan.id,index,{repRange:value.trim()})}}>{item.sets} × {item.repRange}{item.perSide?' / 每侧':''} · 修改次数</button>:<><small>{item.sets} × {item.repRange}{item.perSide?' / 每侧':''}</small>{target&&<small className={`week-target ${target.direction}`}>本周 {target.sets} × {target.repRange} · RIR {target.targetRir}{target.suggestedWeight?` · ${target.suggestedWeight}${state.settings.unit}`:''}</small>}</>}</div>{editing && <div className="edit-controls"><button onClick={()=>updatePlanExercise(plan.id,index,{sets:Math.max(1,item.sets-1)})}><Minus size={14}/></button><b>{item.sets}</b><button onClick={()=>updatePlanExercise(plan.id,index,{sets:item.sets+1})}><Plus size={14}/></button><button className="danger" onClick={()=>removePlanExercise(plan.id,index)}><Trash2 size={15}/></button></div>}</div>})}
          {editing && <><button className="add-exercise" onClick={()=>setAddingTo(addingTo===plan.id?null:plan.id)}><Plus size={16}/> 添加动作</button>{addingTo===plan.id&&<div className="exercise-picker">{exercises.filter((item)=>!plan.exercises.some((p)=>p.exerciseId===item.id)).slice(0,12).map((item)=><button key={item.id} onClick={()=>{addPlanExercise(plan.id,item.id);setAddingTo(null)}}><span>{item.category==='臀部'?'🍑':item.category==='腿部'?'🦵':item.category==='背部'?'🪽':'💪'}</span>{item.name}<small>{item.category}</small></button>)}</div>}</>}
          <button className="primary-button plan-start" onClick={()=>onStart(plan.id)}><Play size={17} fill="currentColor"/> 开始这套训练</button>
        </div>}
      </article>
    })}</div>
    {scheduleOpen&&<ScheduleEditor onClose={()=>setScheduleOpen(false)}/>} 
  </main>
}
