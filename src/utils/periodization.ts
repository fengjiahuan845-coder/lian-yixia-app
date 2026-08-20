import { exerciseMap } from '../data/exercises'
import type { AppSettings, CyclePhase, CycleWeekPlan, ExerciseTarget, TrainingCycleState, WorkoutPlan, WorkoutSession } from '../types'
import { mondayOf, weekKey } from './date'

interface WeekProfile {
  phase: CyclePhase
  title: string
  summary: string
  rir: string
  isDeload?: boolean
  addMainSet?: boolean
}

const profiles: WeekProfile[] = [
  { phase:'foundation', title:'找回节奏', summary:'用从容的重量建立本周期基线，动作质量优先。', rir:'3+' },
  { phase:'foundation', title:'稳定重复', summary:'保持动作稳定，在原重量上多完成一点次数。', rir:'2–3' },
  { phase:'build', title:'容量积累', summary:'主要动作增加一点训练量，为后续加重打底。', rir:'2', addMainSet:true },
  { phase:'build', title:'小步加重', summary:'达到次数上限的动作可以小幅加重，其他动作稳住。', rir:'2' },
  { phase:'intensify', title:'强度推进', summary:'让工作组更扎实，但仍然保留一次漂亮的余力。', rir:'1–2' },
  { phase:'intensify', title:'超负荷周', summary:'重点动作再向前一步，辅助动作不必全部拼尽。', rir:'1', addMainSet:true },
  { phase:'peak', title:'表现周', summary:'检验这段时间的进步，只在状态好时挑战新纪录。', rir:'1' },
  { phase:'deload', title:'自动减量周', summary:'组数减少约 40%，重量回退，让身体吸收前七周训练。', rir:'3+', isDeload:true },
]

export function cyclePosition(cycle: TrainingCycleState, date = new Date()) {
  const anchor = mondayOf(new Date(`${cycle.anchorWeek}T12:00:00`))
  const current = mondayOf(date)
  const elapsedWeeks = Math.max(0, Math.round((current.getTime() - anchor.getTime()) / 604800000))
  return {
    cycleNumber: Math.floor(elapsedWeeks / cycle.lengthWeeks) + 1,
    weekNumber: (elapsedWeeks % cycle.lengthWeeks) + 1,
  }
}

function rangeBounds(range: string) {
  const values = range.match(/\d+/g)?.map(Number) ?? [8, 10]
  return { min: values[0], max: values.at(-1) ?? values[0] }
}

function roundWeight(value: number, unit: AppSettings['unit']) {
  const step = unit === 'kg' ? .5 : 1
  return Math.max(0, Math.round(value / step) * step)
}

function latestExercise(sessions: WorkoutSession[], exerciseId: string, beforeWeek: string) {
  return sessions
    .filter((session)=>session.status==='completed' && session.date < beforeWeek)
    .sort((a,b)=>(b.completedAt??b.startedAt).localeCompare(a.completedAt??a.startedAt))
    .flatMap((session)=>session.exercises.filter((exercise)=>exercise.exerciseId===exerciseId))
    .find((exercise)=>exercise.sets.some((set)=>set.completed && !!set.weight && !!set.reps))
}

function weightTarget(sessions: WorkoutSession[], exerciseId: string, repRange: string, week: string, profile: WeekProfile, unit: AppSettings['unit']) {
  const previous = latestExercise(sessions, exerciseId, week)
  if (!previous) return { weight:null, direction:'baseline' as const, reason:'先记录一组舒服、标准的基线重量' }
  const sets = previous.sets.filter((set)=>set.completed && !!set.weight && !!set.reps)
  if (!sets.length) return { weight:null, direction:'baseline' as const, reason:'先建立准确的训练基线' }
  const workingWeight = Math.max(...sets.map((set)=>set.weight ?? 0))
  if (profile.isDeload) return {
    weight:roundWeight(workingWeight * .85, unit), direction:'reduce' as const, reason:'减量周建议使用上次约 85% 的重量'
  }
  const { min, max } = rangeBounds(repRange)
  const reachedTop = sets.length >= previous.targetSets && sets.every((set)=>(set.reps??0)>=max) && sets.every((set)=>set.rir===null || (set.rir??0)>=1)
  const struggled = sets.some((set)=>(set.reps??0)<min) || sets.filter((set)=>set.rir===0).length >= Math.ceil(sets.length / 2)
  if (struggled) return {
    weight:roundWeight(workingWeight * .95, unit), direction:'reduce' as const, reason:'上次低于目标次数或多组接近力竭，先回退一点'
  }
  if (reachedTop) {
    const increment = unit === 'kg' ? 2.5 : 5
    return { weight:workingWeight + increment, direction:'increase' as const, reason:'上次所有工作组达到次数上限，建议小幅加重' }
  }
  return { weight:workingWeight, direction:'maintain' as const, reason:'继续用上次重量，在次数区间内积累高质量重复' }
}

export function generateCycleWeek(cycle: TrainingCycleState, plans: WorkoutPlan[], sessions: WorkoutSession[], settings: AppSettings, date = new Date()): CycleWeekPlan {
  const currentWeek = weekKey(date)
  const position = cyclePosition(cycle, date)
  const profile = profiles[position.weekNumber - 1]
  const exerciseTargets: ExerciseTarget[] = plans.flatMap((plan)=>plan.exercises.map((exercise,index)=>{
    const weight = weightTarget(sessions, exercise.exerciseId, exercise.repRange, currentWeek, profile, settings.unit)
    const sets = profile.isDeload
      ? Math.max(1, Math.ceil(exercise.sets * .6))
      : exercise.sets + (profile.addMainSet && index < 2 ? 1 : 0)
    return {
      planId:plan.id, exerciseId:exercise.exerciseId, sets, repRange:exercise.repRange,
      targetRir:profile.rir, suggestedWeight:weight.weight, direction:weight.direction, reason:weight.reason,
    }
  }))
  const personalized = exerciseTargets.find((target)=>target.direction==='increase') ?? exerciseTargets.find((target)=>target.suggestedWeight)
  const exerciseName = personalized ? exerciseMap.get(personalized.exerciseId)?.name : undefined
  const personalizedPlan = personalized ? plans.find((plan)=>plan.id===personalized.planId) : undefined
  const categoryLabel = personalizedPlan?.splitLabel ?? personalizedPlan?.name ?? '本周通用'
  const performanceTask = personalized?.direction==='increase'
    ? { id:'personal-progress', planId:personalized.planId, categoryLabel, title:`${exerciseName}小挑战`, description:`尝试 ${personalized.suggestedWeight}${settings.unit}，先以次数区间下限为目标。` }
    : personalized
      ? { id:'personal-quality', planId:personalized.planId, categoryLabel, title:`稳住${exerciseName}`, description:`沿用 ${personalized.suggestedWeight}${settings.unit}，争取多一次标准重复。` }
      : { id:'baseline', categoryLabel:'本周通用', title:'建立本周期基线', description:'如实记录重量、次数和 RIR，下周建议会更准确。' }
  const phaseTask = profile.isDeload
    ? { id:'phase-focus', categoryLabel:'本周通用', title:'主动恢复', description:'每组都保留 3 次以上余力，结束时应该感觉还能继续。' }
    : profile.phase==='peak'
      ? { id:'phase-focus', categoryLabel:'本周通用', title:'漂亮地刷新纪录', description:'只有热身状态好时才挑战，动作标准比数字更重要。' }
      : { id:'phase-focus', categoryLabel:'本周通用', title:'本周技术关键词', description:position.weekNumber % 2 ? '离心阶段放慢一点，每一次重复保持同样轨迹。' : '工作组前先做一组轻重量热身，找到目标肌肉发力。' }
  return {
    weekKey:currentWeek, cycleNumber:position.cycleNumber, weekNumber:position.weekNumber,
    phase:profile.phase, title:profile.title, summary:profile.summary, targetRir:profile.rir,
    isDeload:!!profile.isDeload, tasks:[performanceTask,phaseTask], exerciseTargets,
  }
}

export function baseCycleWeek(suggested: CycleWeekPlan, plans: WorkoutPlan[]): CycleWeekPlan {
  return {
    ...suggested,
    exerciseTargets:suggested.exerciseTargets.map((target)=>{
      const base = plans.find((plan)=>plan.id===target.planId)?.exercises.find((item)=>item.exerciseId===target.exerciseId)
      return { ...target, sets:base?.sets??target.sets, repRange:base?.repRange??target.repRange, suggestedWeight:null, direction:'baseline', reason:'本周保持基础模板，由你自行选择重量' }
    }),
  }
}

export const cyclePhaseLabel: Record<CyclePhase,string> = {
  foundation:'基础适应', build:'容量积累', intensify:'强度推进', peak:'表现检验', deload:'恢复减量'
}
