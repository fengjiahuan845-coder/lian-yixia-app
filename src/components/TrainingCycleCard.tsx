import { useState } from 'react'
import { Check, ChevronDown, ChevronUp, RefreshCw, Sparkles, TrendingUp } from 'lucide-react'
import { useAppStore } from '../store/AppStore'
import { cyclePhaseLabel } from '../utils/periodization'

const weekNames = ['找回节奏','稳定重复','容量积累','小步加重','强度推进','超负荷周','表现周','减量周']

export function TrainingCycleCard({ detailed=false }: { detailed?:boolean }) {
  const { currentCycleWeek:week, cycleWeekAccepted, acceptCycleWeek, state } = useAppStore()
  const [open,setOpen] = useState(false)
  const changed = week.exerciseTargets.filter((target)=>target.direction==='increase').length
  const reduced = week.exerciseTargets.filter((target)=>target.direction==='reduce').length
  return <section className={`cycle-card cycle-card-compact ${week.isDeload?'deload':''} ${detailed?'detailed':''} ${open?'open':'collapsed'}`}>
    <button className="cycle-card-summary" onClick={()=>setOpen(!open)} aria-expanded={open}>
      <span className="cycle-week-index">W{week.weekNumber}</span>
      <span className="cycle-title-copy"><small>8 周训练周期 · 第 {week.cycleNumber} 轮</small><strong>第 {week.weekNumber} 周 · {week.title}</strong></span>
      <span className="cycle-quick"><i>{cyclePhaseLabel[week.phase]}</i><small>RIR {week.targetRir}</small></span>
      {open?<ChevronUp size={18}/>:<ChevronDown size={18}/>}
    </button>
    {!open&&<p className="cycle-collapsed-note">{cycleWeekAccepted?'本周目标已确认':'点击查看并确认本周目标'}</p>}
    {open&&<div className="cycle-card-details">
      <div className="cycle-dots" aria-label={`8 周周期第 ${week.weekNumber} 周`}>
        {weekNames.map((name,index)=><i key={name} className={`${index+1<week.weekNumber?'done':''} ${index+1===week.weekNumber?'current':''}`}><b>{index+1}</b>{detailed&&<small>{name}</small>}</i>)}
      </div>
      <p className="cycle-summary">{week.summary}</p>
      <div className="cycle-facts">
        <span><TrendingUp size={14}/>{week.isDeload?`${reduced} 个动作自动回退`:`${changed} 个动作可以加重`}</span>
        <span>目标 RIR {week.targetRir}</span>
      </div>
      <div className="weekly-tasks">
        {week.tasks.map((task,index)=><div key={task.id}><span>{index===0?'✦':'♡'}</span><p><small className="task-scope">{task.categoryLabel??'本周通用'}</small><strong>{task.title}</strong><small>{task.description}</small></p></div>)}
      </div>
      {!cycleWeekAccepted ? <div className="cycle-actions">
        <button className="primary-button" onClick={()=>acceptCycleWeek('recommended')}><Sparkles size={17}/>采用本周建议</button>
        <button className="cycle-base-button" onClick={()=>acceptCycleWeek('base')}><RefreshCw size={14}/>保持基础目标</button>
        <small>建议来自此前的重量、次数和 RIR；采用后仍可在训练中修改。</small>
      </div> : <div className="cycle-accepted"><Check size={15}/><span><strong>本周目标已确认</strong><small>{week.acceptedMode==='base'?'使用基础模板，自行选择重量':`建议重量已准备好 · ${state.settings.unit}`}</small></span></div>}
      {detailed&&<div className="cycle-roadmap">
        <h3>这一轮会怎样推进</h3>
        <p><b>1–2 周</b> 建立基线与稳定动作</p><p><b>3–4 周</b> 增加容量并小步加重</p>
        <p><b>5–6 周</b> 推进强度与超负荷</p><p><b>第 7 周</b> 状态好时检验表现</p>
        <p><b>第 8 周</b> 自动减少约 40% 组数和 15% 重量</p>
      </div>}
    </div>}
  </section>
}
