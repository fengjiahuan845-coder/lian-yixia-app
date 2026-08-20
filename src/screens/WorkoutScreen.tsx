import { useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleHelp, MoreHorizontal, Sparkles, X } from 'lucide-react'
import { RestTimer } from '../components/RestTimer'
import { exerciseMap } from '../data/exercises'
import { useAppStore } from '../store/AppStore'
import { cyclePhaseLabel } from '../utils/periodization'

function repMax(range: string) {
  const nums = range.match(/\d+/g)?.map(Number) ?? []
  return nums.at(-1) ?? 10
}

export function WorkoutScreen({ onExit, onComplete }: { onExit:()=>void; onComplete:()=>void }) {
  const { state, updateSet, lastExerciseSession, replaceTodayExercise, updatePlanExercise, setLightMode, finishWorkout } = useAppStore()
  const session = state.activeSession
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [timerSeconds, setTimerSeconds] = useState<number | null>(null)
  const [showRirHelp, setShowRirHelp] = useState(false)
  const [showLightMode, setShowLightMode] = useState(false)
  const [showReplace, setShowReplace] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const inputRefs = useRef<Record<string,HTMLInputElement|null>>({})
  const current = session?.exercises[exerciseIndex]
  const info = current ? exerciseMap.get(current.exerciseId) : undefined
  const last = current ? lastExerciseSession(current.exerciseId) : undefined
  const suggestion = useMemo(() => {
    if (current?.suggestedWeight) return null
    if (!last) return null
    const done = last.sets.filter((set)=>set.completed && set.weight && set.reps)
    if (!done.length || done.some((set)=>(set.reps??0)<repMax(last.repRange))) return null
    const weight = Math.max(...done.map((set)=>set.weight??0))
    return { from:weight, next:weight+(state.settings.unit==='kg'?2.5:5) }
  }, [current?.suggestedWeight,last,state.settings.unit])

  if (!session || !current || !info) return null
  const completedSets = session.exercises.reduce((n,item)=>n+item.sets.filter((set)=>set.completed).length,0)
  const totalSets = session.exercises.reduce((n,item)=>n+item.sets.length,0)
  const alternatives = info.alternatives.map((id)=>exerciseMap.get(id)).filter(Boolean)
  const completeSet = (setIndex:number) => {
    const set = current.sets[setIndex]
    if (set.completed) { updateSet(exerciseIndex,setIndex,{completed:false,completedAt:undefined}); return }
    if (!set.weight || !set.reps) return
    updateSet(exerciseIndex,setIndex,{completed:true,completedAt:new Date().toISOString()})
    setTimerSeconds(info.restSeconds || state.settings.defaultRestSeconds)
    window.setTimeout(()=>inputRefs.current[`${exerciseIndex}-${setIndex+1}-weight`]?.focus(),80)
  }
  const adoptSuggestion = () => current.sets.forEach((set,index)=>{if(!set.completed)updateSet(exerciseIndex,index,{weight:suggestion?.next??null})})
  const goNext = () => exerciseIndex < session.exercises.length-1 ? setExerciseIndex(exerciseIndex+1) : finish()
  const finish = () => {
    if (completedSets < totalSets && !confirm(`还有 ${totalSets-completedSets} 组未完成，仍要结束训练吗？`)) return
    finishWorkout(); onComplete()
  }
  const chooseReplacement = (newId:string, forever=false) => {
    replaceTodayExercise(exerciseIndex,newId)
    if (forever) updatePlanExercise(session.planId,exerciseIndex,{exerciseId:newId})
    setShowReplace(false)
  }
  return <main className="workout-screen">
    <header className="workout-header"><button className="icon-button" onClick={onExit}><ArrowLeft/></button><div>{session.splitLabel&&<small className="workout-split-label">今日主练 · {session.splitLabel}</small>}<strong>{session.planName}</strong><span>动作 {exerciseIndex+1} / {session.exercises.length}</span></div><button className="icon-button" onClick={()=>setShowMenu(!showMenu)}><MoreHorizontal/></button>{showMenu&&<div className="overflow-menu"><button onClick={()=>{setShowLightMode(true);setShowMenu(false)}}>今天状态不好</button><button onClick={()=>{setShowReplace(true);setShowMenu(false)}}>替换当前动作</button><button onClick={finish}>提前结束训练</button></div>}</header>
    <div className="workout-progress"><i style={{width:`${(exerciseIndex+1)/session.exercises.length*100}%`}}/></div>
    {session.cycleWeekNumber&&<div className={`workout-cycle-strip ${session.cyclePhase==='deload'?'deload':''}`}><span>第 {session.cycleWeekNumber} 周</span><strong>{session.cyclePhase?cyclePhaseLabel[session.cyclePhase]:'周期目标'}</strong><small>目标 RIR {current.targetRir??'自选'}</small></div>}
    <section className="exercise-focus"><div className="exercise-heading"><span>{info.category==='臀部'?'🍑':info.category==='腿部'?'🦵':info.category==='背部'?'🪽':info.category==='核心'?'🔥':'💪'}</span><div><p>{info.englishName}</p><h1>{info.name}</h1><strong>目标 {current.targetSets} × {current.repRange}{current.targetRir?` · RIR ${current.targetRir}`:''}</strong></div></div><button className="replace-link" onClick={()=>setShowReplace(true)}>替换动作</button></section>

    {session.lightMode && <div className="light-banner"><span>☁️</span><div><strong>轻量模式进行中</strong><p>主要动作减少 1 组。今天的目标是保持训练习惯 ♡</p></div><button onClick={()=>setLightMode(false)}><X size={16}/></button></div>}

    {last ? <section className="last-session"><div><p className="eyebrow">LAST TIME</p><h2>上次训练</h2></div><div className="last-sets">{last.sets.filter((set)=>set.completed).map((set)=><span key={set.id}>{set.weight}{state.settings.unit} <b>×</b> {set.reps}</span>)}</div></section> : <section className="last-session first-time"><span>✨</span><div><strong>第一次记录这个动作</strong><p>完成后，下次来就不用回忆重量啦。</p></div></section>}

    {current.adjustmentReason&&<section className={`cycle-exercise-target ${session.cyclePhase==='deload'?'deload':''}`}><div><Sparkles size={19}/></div><span><small>本周周期目标</small><strong>{current.suggestedWeight?`${current.suggestedWeight}${state.settings.unit} · `:''}{current.targetSets} × {current.repRange}</strong><p>{current.adjustmentReason}</p></span></section>}

    {suggestion && <section className="suggestion-card"><div className="suggestion-icon"><Sparkles size={20}/></div><div><p className="eyebrow">可以挑战一下</p><h3>{suggestion.next}{state.settings.unit} × {current.repRange}</h3><p>上次已用 {suggestion.from}{state.settings.unit} 达到次数上限。</p></div><button className="soft-button small" onClick={adoptSuggestion}>采用建议</button></section>}

    <section className="sets-section"><div className="sets-head"><span>SET</span><span>{state.settings.unit.toUpperCase()}</span><span>REPS</span><button onClick={()=>setShowRirHelp(!showRirHelp)}>RIR <CircleHelp size={13}/></button><span>完成</span></div>
      {showRirHelp&&<div className="rir-help">RIR = 这一组结束后，你感觉自己还能标准完成多少次。可以不填。</div>}
      {current.sets.map((set,setIndex)=><div className={`set-row ${set.completed?'completed':''}`} key={set.id}><strong>{set.setNumber}</strong>
        <input ref={(node)=>{inputRefs.current[`${exerciseIndex}-${setIndex}-weight`]=node}} aria-label={`第 ${set.setNumber} 组重量`} inputMode="decimal" type="number" min="0" step="0.5" placeholder={current.suggestedWeight?.toString()??last?.sets[setIndex]?.weight?.toString()??'—'} value={set.weight??''} onChange={(e)=>updateSet(exerciseIndex,setIndex,{weight:e.target.value===''?null:Number(e.target.value)})}/>
        <input aria-label={`第 ${set.setNumber} 组次数`} inputMode="numeric" type="number" min="0" step="1" placeholder={last?.sets[setIndex]?.reps?.toString()??'—'} value={set.reps??''} onChange={(e)=>updateSet(exerciseIndex,setIndex,{reps:e.target.value===''?null:Number(e.target.value)})}/>
        <select aria-label={`第 ${set.setNumber} 组 RIR`} value={set.rir??''} onChange={(e)=>updateSet(exerciseIndex,setIndex,{rir:e.target.value===''?null:Number(e.target.value) as 0|1|2|3})}><option value="">—</option><option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="3">3+</option></select>
        <button aria-label={`完成第 ${set.setNumber} 组`} className="set-check" disabled={!set.completed&&(!set.weight||!set.reps)} onClick={()=>completeSet(setIndex)}>{set.completed?<Check size={19}/>:null}</button>
      </div>)}
      <p className="autosave-note">输入和完成状态会自动保存</p>
    </section>

    <section className="exercise-notes"><button><span>动作提示</span><small>{info.instructions}</small><ChevronDown size={17}/></button></section>
    <div className="workout-bottom"><div><span>{completedSets} / {totalSets}</span><div><i style={{width:`${completedSets/totalSets*100}%`}}/></div></div><button className="primary-button" onClick={goNext}>{exerciseIndex===session.exercises.length-1?'完成训练':'下一个动作'}<ArrowRight size={18}/></button></div>

    {timerSeconds!==null&&<RestTimer seconds={timerSeconds} sound={state.settings.sound} vibration={state.settings.vibration} onClose={()=>setTimerSeconds(null)}/>} 
    {showLightMode&&<div className="modal-backdrop" onClick={()=>setShowLightMode(false)}><div className="modal-card" onClick={(e)=>e.stopPropagation()}><button className="modal-x" onClick={()=>setShowLightMode(false)}><X/></button><span className="modal-emoji">☁️</span><h2>没关系，今天少练一点。</h2><p>轻量模式会让前三个主要动作各减少 1 组，仅影响今天，不修改你的原计划。</p><div className="modal-actions"><button className="primary-button" onClick={()=>{setLightMode(true);setShowLightMode(false)}}>开启轻量模式</button><button className="text-button" onClick={()=>setShowLightMode(false)}>继续正常训练</button></div><small>今天的目标是保持训练习惯 ♡</small></div></div>}
    {showReplace&&<div className="modal-backdrop" onClick={()=>setShowReplace(false)}><div className="modal-card replacement-modal" onClick={(e)=>e.stopPropagation()}><button className="modal-x" onClick={()=>setShowReplace(false)}><X/></button><p className="eyebrow">SAME MUSCLE GROUP</p><h2>替换 {info.name}</h2><p>选择一个更方便的动作。</p>{alternatives.length?<div className="replacement-list">{alternatives.map((alt)=><div key={alt!.id}><span><strong>{alt!.name}</strong><small>{alt!.equipment} · {alt!.suggestedReps}</small></span><button onClick={()=>chooseReplacement(alt!.id)}>仅今天</button><button onClick={()=>chooseReplacement(alt!.id,true)}>以后都用</button></div>)}</div>:<p className="empty-copy">暂时没有同类替换动作。</p>}</div></div>}
  </main>
}
