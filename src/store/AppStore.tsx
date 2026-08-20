import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { exerciseMap } from '../data/exercises'
import { localDateKey, weekKey } from '../utils/date'
import { baseCycleWeek, generateCycleWeek } from '../utils/periodization'
import { loadState, resetState as clearStorage, saveState } from './storage'
import type { AppSettings, AppState, CardioPrescription, CardioSession, CycleWeekPlan, PersonalRecord, SessionExercise, WeeklySchedule, WorkoutPlan, WorkoutSession, WorkoutSet } from '../types'

const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
const cloneSchedule = (schedule: WeeklySchedule): WeeklySchedule => JSON.parse(JSON.stringify(schedule)) as WeeklySchedule

function cardioElapsed(session: CardioSession, now = new Date()) {
  if (session.status !== 'active' || !session.lastResumedAt) return session.elapsedSeconds
  return session.elapsedSeconds + Math.max(0, Math.floor((now.getTime() - new Date(session.lastResumedAt).getTime()) / 1000))
}

interface AppStoreValue {
  state: AppState
  effectiveSchedule: WeeklySchedule
  currentCycleWeek: CycleWeekPlan
  cycleWeekAccepted: boolean
  acceptCycleWeek: (mode: 'recommended' | 'base') => void
  completeOnboarding: (settings: Partial<AppSettings>) => void
  updateSettings: (settings: Partial<AppSettings>) => void
  saveWeeklySchedule: (schedule: WeeklySchedule, scope: 'week' | 'recurring') => void
  startWorkout: (planId: string, lightMode?: boolean) => void
  discardWorkout: () => void
  updateSet: (exerciseIndex: number, setIndex: number, patch: Partial<WorkoutSet>) => void
  setLightMode: (enabled: boolean) => void
  replaceTodayExercise: (exerciseIndex: number, exerciseId: string) => void
  finishWorkout: () => WorkoutSession | null
  lastExerciseSession: (exerciseId: string) => SessionExercise | undefined
  updatePlanExercise: (planId: string, index: number, patch: { sets?: number; repRange?: string; exerciseId?: string }) => void
  removePlanExercise: (planId: string, index: number) => void
  addPlanExercise: (planId: string, exerciseId: string) => void
  startCardio: (prescription: CardioPrescription, date?: string) => void
  pauseCardio: () => void
  resumeCardio: () => void
  finishCardio: () => CardioSession | null
  discardCardio: () => void
  resetAllData: () => void
}

const AppStoreContext = createContext<AppStoreValue | null>(null)

function makeSession(plan: WorkoutPlan, lightMode: boolean, cycleWeek?: CycleWeekPlan): WorkoutSession {
  const sessionExercises = plan.exercises.map((item, index) => {
    const target = cycleWeek?.exerciseTargets.find((value)=>value.planId===plan.id && value.exerciseId===item.exerciseId)
    const plannedSets = target?.sets ?? item.sets
    const targetSets = lightMode && index < 3 ? Math.max(1, plannedSets - 1) : plannedSets
    return {
      exerciseId: item.exerciseId,
      targetSets,
      repRange: target?.repRange ?? item.repRange,
      targetRir: target?.targetRir,
      suggestedWeight: target?.suggestedWeight,
      adjustmentReason: target?.reason,
      sets: Array.from({ length: targetSets }, (_, setIndex) => ({
        id: uid(), setNumber: setIndex + 1, weight: target?.suggestedWeight ?? null, reps: null, rir: null, completed: false
      }))
    }
  })
  return {
    id: uid(), planId: plan.id, planName: plan.name, splitLabel:plan.splitLabel, date: localDateKey(), startedAt: new Date().toISOString(),
    status: 'active', lightMode, exercises: sessionExercises, durationMinutes: 0, volume: 0, prCount: 0,
    cycleNumber:cycleWeek?.cycleNumber, cycleWeekNumber:cycleWeek?.weekNumber, cyclePhase:cycleWeek?.phase,
  }
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState())
  const currentWeek = weekKey()
  const effectiveSchedule = state.scheduleOverrides[currentWeek] ?? state.weeklySchedule
  const acceptedCycleWeek = state.trainingCycle.acceptedWeeks[currentWeek]
  const currentCycleWeek = useMemo(() => acceptedCycleWeek ?? generateCycleWeek(
    state.trainingCycle, state.plans, state.sessions, state.settings
  ), [acceptedCycleWeek, state.plans, state.sessions, state.settings, state.trainingCycle])
  const cycleWeekAccepted = !!acceptedCycleWeek

  useEffect(() => saveState(state), [state])

  const value = useMemo<AppStoreValue>(() => ({
    state,
    effectiveSchedule,
    currentCycleWeek,
    cycleWeekAccepted,
    acceptCycleWeek: (mode) => setState((current) => {
      const key = weekKey()
      const proposed = generateCycleWeek(current.trainingCycle, current.plans, current.sessions, current.settings)
      const selected = mode === 'base' ? baseCycleWeek(proposed, current.plans) : proposed
      const accepted: CycleWeekPlan = { ...selected, acceptedMode:mode, acceptedAt:new Date().toISOString() }
      return { ...current, trainingCycle:{
        ...current.trainingCycle,
        acceptedWeeks:{ ...current.trainingCycle.acceptedWeeks, [key]:accepted }
      } }
    }),
    completeOnboarding: (settings) => setState((current) => ({
      ...current, onboardingComplete: true, settings: { ...current.settings, ...settings, weeklyGoal: 5 }
    })),
    updateSettings: (settings) => setState((current) => ({
      ...current, settings: { ...current.settings, ...settings }
    })),
    saveWeeklySchedule: (schedule, scope) => setState((current) => {
      const copy = cloneSchedule(schedule)
      if (scope === 'week') return { ...current, scheduleOverrides: { ...current.scheduleOverrides, [weekKey()]: copy } }
      return {
        ...current,
        weeklySchedule: copy,
        scheduleOverrides: { ...current.scheduleOverrides, [weekKey()]: cloneSchedule(copy) }
      }
    }),
    startWorkout: (planId, lightMode = false) => setState((current) => {
      const plan = current.plans.find((item) => item.id === planId)
      if (!plan || !plan.exercises.length) return current
      return { ...current, activeSession: makeSession(plan, lightMode, current.trainingCycle.acceptedWeeks[weekKey()]) }
    }),
    discardWorkout: () => setState((current) => ({ ...current, activeSession: null })),
    updateSet: (exerciseIndex, setIndex, patch) => setState((current) => {
      if (!current.activeSession) return current
      const exercises = current.activeSession.exercises.map((exercise, eIndex) => eIndex !== exerciseIndex ? exercise : ({
        ...exercise,
        sets: exercise.sets.map((set, sIndex) => sIndex !== setIndex ? set : { ...set, ...patch })
      }))
      return { ...current, activeSession: { ...current.activeSession, exercises } }
    }),
    setLightMode: (enabled) => setState((current) => {
      const session = current.activeSession
      if (!session || session.lightMode === enabled) return current
      const plan = current.plans.find((item) => item.id === session.planId)
      if (!plan) return current
      const replacement = makeSession(plan, enabled, current.trainingCycle.acceptedWeeks[weekKey()])
      return { ...current, activeSession: { ...replacement, id: session.id, startedAt: session.startedAt, date: session.date } }
    }),
    replaceTodayExercise: (exerciseIndex, exerciseId) => setState((current) => {
      if (!current.activeSession) return current
      const exercises = current.activeSession.exercises.map((item, index) => index !== exerciseIndex ? item : ({
        ...item, originalExerciseId: item.originalExerciseId ?? item.exerciseId, exerciseId
      }))
      return { ...current, activeSession: { ...current.activeSession, exercises } }
    }),
    finishWorkout: () => {
      let finished: WorkoutSession | null = null
      setState((current) => {
        const active = current.activeSession
        if (!active) return current
        const completedAt = new Date()
        const durationMinutes = Math.max(1, Math.round((completedAt.getTime() - new Date(active.startedAt).getTime()) / 60000))
        const volume = active.exercises.reduce((total, item) => total + item.sets.reduce((sum, set) =>
          sum + (set.completed ? (set.weight ?? 0) * (set.reps ?? 0) : 0), 0), 0)
        const recordMap = new Map(current.records.map((record) => [record.exerciseId, record]))
        let prCount = 0
        active.exercises.forEach((item) => {
          const validSets = item.sets.filter((set) => set.completed && set.weight && set.reps)
          if (!validSets.length) return
          const old = recordMap.get(item.exerciseId)
          const maxWeight = Math.max(old?.maxWeight ?? 0, ...validSets.map((set) => set.weight ?? 0))
          const maxReps = Math.max(old?.maxReps ?? 0, ...validSets.map((set) => set.reps ?? 0))
          const estimated1RM = Math.max(old?.estimated1RM ?? 0, ...validSets.map((set) =>
            (set.weight ?? 0) * (1 + (set.reps ?? 0) / 30)))
          if (!old || maxWeight > old.maxWeight || maxReps > old.maxReps || estimated1RM > old.estimated1RM) prCount += 1
          const record: PersonalRecord = { exerciseId: item.exerciseId, maxWeight, maxReps, estimated1RM, updatedAt: completedAt.toISOString() }
          recordMap.set(item.exerciseId, record)
        })
        finished = { ...active, completedAt: completedAt.toISOString(), status: 'completed', durationMinutes, volume, prCount }
        return { ...current, sessions: [finished, ...current.sessions], activeSession: null, records: [...recordMap.values()] }
      })
      return finished
    },
    lastExerciseSession: (exerciseId) => {
      for (const session of state.sessions) {
        const match = session.exercises.find((item) => item.exerciseId === exerciseId)
        if (match) return match
      }
      return undefined
    },
    updatePlanExercise: (planId, index, patch) => setState((current) => ({
      ...current, plans: current.plans.map((plan) => plan.id !== planId ? plan : ({
        ...plan, exercises: plan.exercises.map((item, itemIndex) => itemIndex !== index ? item : ({ ...item, ...patch }))
      }))
    })),
    removePlanExercise: (planId, index) => setState((current) => ({
      ...current, plans: current.plans.map((plan) => plan.id !== planId ? plan : ({
        ...plan, exercises: plan.exercises.filter((_, itemIndex) => itemIndex !== index)
      }))
    })),
    addPlanExercise: (planId, exerciseId) => setState((current) => ({
      ...current, plans: current.plans.map((plan) => plan.id !== planId ? plan : ({
        ...plan, exercises: [...plan.exercises, { exerciseId, sets: 3, repRange: exerciseMap.get(exerciseId)?.suggestedReps ?? '8–12' }]
      }))
    })),
    startCardio: (prescription, date = localDateKey()) => setState((current) => {
      if (current.activeCardioSession?.prescriptionId === prescription.id && current.activeCardioSession.date === date) return current
      const now = new Date().toISOString()
      const active: CardioSession = {
        id: uid(), prescriptionId: prescription.id, date, type: prescription.type, customName: prescription.customName,
        targetMinutes: prescription.durationMinutes, durationMinutes: 0, intensity: prescription.intensity,
        timing: prescription.timing, status: 'active', elapsedSeconds: 0, startedAt: now, lastResumedAt: now
      }
      return { ...current, activeCardioSession: active }
    }),
    pauseCardio: () => setState((current) => current.activeCardioSession ? ({
      ...current,
      activeCardioSession: { ...current.activeCardioSession, elapsedSeconds: cardioElapsed(current.activeCardioSession), status: 'paused', lastResumedAt: undefined }
    }) : current),
    resumeCardio: () => setState((current) => current.activeCardioSession ? ({
      ...current,
      activeCardioSession: { ...current.activeCardioSession, status: 'active', lastResumedAt: new Date().toISOString() }
    }) : current),
    finishCardio: () => {
      let finished: CardioSession | null = null
      setState((current) => {
        if (!current.activeCardioSession) return current
        const elapsedSeconds = cardioElapsed(current.activeCardioSession)
        finished = {
          ...current.activeCardioSession, status: 'completed', elapsedSeconds,
          durationMinutes: Math.max(1, Math.round(elapsedSeconds / 60)), completedAt: new Date().toISOString(), lastResumedAt: undefined
        }
        return { ...current, cardioSessions: [finished, ...current.cardioSessions], activeCardioSession: null }
      })
      return finished
    },
    discardCardio: () => setState((current) => ({ ...current, activeCardioSession: null })),
    resetAllData: () => { clearStorage(); setState(loadState()) }
  }), [cycleWeekAccepted, currentCycleWeek, effectiveSchedule, state])

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

export function useAppStore() {
  const context = useContext(AppStoreContext)
  if (!context) throw new Error('useAppStore must be used inside AppStoreProvider')
  return context
}

export { cardioElapsed }
