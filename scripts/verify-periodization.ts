import { defaultPlans, defaultSettings } from '../src/data/defaults'
import type { TrainingCycleState, WorkoutSession } from '../src/types'
import { baseCycleWeek, cyclePosition, generateCycleWeek } from '../src/utils/periodization'

function assert(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message)
}

const cycle: TrainingCycleState = { anchorWeek:'2026-08-10', lengthWeeks:8, acceptedWeeks:{} }
const successfulSession: WorkoutSession = {
  id:'history-1', planId:'glutes-a', planName:'臀腿 A', date:'2026-08-09',
  startedAt:'2026-08-09T02:00:00.000Z', completedAt:'2026-08-09T03:00:00.000Z', status:'completed',
  lightMode:false, durationMinutes:60, volume:2400, prCount:0,
  exercises:[{ exerciseId:'barbell-hip-thrust', targetSets:4, repRange:'8–10', sets:Array.from({length:4},(_,index)=>({
    id:`set-${index}`, setNumber:index+1, weight:60, reps:10, rir:2 as const, completed:true,
  })) }],
}

const week1 = generateCycleWeek(cycle, defaultPlans, [successfulSession], defaultSettings, new Date('2026-08-10T12:00:00'))
const hipThrust = week1.exerciseTargets.find((target)=>target.planId==='glutes-a'&&target.exerciseId==='barbell-hip-thrust')
assert(week1.weekNumber===1 && week1.phase==='foundation', '周期应从第 1 周开始')
assert(hipThrust?.suggestedWeight===62.5 && hipThrust.direction==='increase', '达到次数上限后应建议增加 2.5kg')

const week8 = generateCycleWeek(cycle, defaultPlans, [successfulSession], defaultSettings, new Date('2026-09-28T12:00:00'))
const deloadTarget = week8.exerciseTargets.find((target)=>target.planId==='glutes-a'&&target.exerciseId==='barbell-hip-thrust')
assert(week8.weekNumber===8 && week8.isDeload, '第 8 周应自动进入减量周')
assert(deloadTarget?.sets===3 && deloadTarget.suggestedWeight===51, '减量周应减少约 40% 组数并使用约 85% 重量')

const base = baseCycleWeek(week1, defaultPlans)
const baseTarget = base.exerciseTargets.find((target)=>target.planId==='glutes-a'&&target.exerciseId==='barbell-hip-thrust')
assert(baseTarget?.sets===4 && baseTarget.suggestedWeight===null, '保持基础目标不应自动填入建议重量')
assert(cyclePosition(cycle,new Date('2026-10-05T12:00:00')).cycleNumber===2, '第 9 周应开始下一轮周期')

console.log('periodization verification passed')
