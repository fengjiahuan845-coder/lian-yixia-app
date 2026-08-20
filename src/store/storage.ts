import type { AppState, TrainingCycleState, WeeklySchedule, WorkoutPlan } from '../types'
import { defaultPlans, defaultSettings, defaultWeeklySchedule } from '../data/defaults'
import { weekKey } from '../utils/date'

const STORAGE_KEY = 'lian-yixia-state-v1'
const SCHEMA_VERSION = 4

const cloneSchedule = (schedule: WeeklySchedule): WeeklySchedule => JSON.parse(JSON.stringify(schedule)) as WeeklySchedule

const clonePlan = (plan: WorkoutPlan): WorkoutPlan => ({
  ...plan,
  day: undefined,
  primaryGroups: plan.primaryGroups ? [...plan.primaryGroups] : undefined,
  exercises: plan.exercises.map((exercise) => ({ ...exercise })),
})

function migratePlans(plans: WorkoutPlan[] | undefined, fromSchemaVersion: number) {
  const strengthPlans = (plans ?? []).filter((plan) => plan.exercises?.length)
  const defaultIds = new Set(defaultPlans.map((plan) => plan.id))
  if (fromSchemaVersion < SCHEMA_VERSION) {
    const customPlans = strengthPlans.filter((plan) => !defaultIds.has(plan.id)).map(clonePlan)
    return [...defaultPlans.map(clonePlan), ...customPlans]
  }
  const merged = strengthPlans.length ? [...strengthPlans] : defaultPlans.map(clonePlan)
  defaultPlans.forEach((plan) => {
    if (!merged.some((item) => item.id === plan.id)) merged.push(clonePlan(plan))
  })
  return merged.map((plan) => {
    const fallback = defaultPlans.find((item) => item.id === plan.id)
    return clonePlan({
      ...plan,
      split: plan.split ?? fallback?.split,
      splitLabel: plan.splitLabel ?? fallback?.splitLabel,
      primaryGroups: plan.primaryGroups ?? fallback?.primaryGroups,
    })
  })
}

function normalizeSchedule(schedule?: WeeklySchedule) {
  const source = schedule?.days?.length === 7 ? schedule : defaultWeeklySchedule
  return {
    days: Array.from({ length: 7 }, (_, index) => {
      const day = index === 6 ? 0 : index + 1
      const value = source.days.find((item) => item.day === day)
      return {
        day,
        strengthPlanId: value?.strengthPlanId ?? null,
        cardio: (value?.cardio ?? []).map((item) => ({ ...item }))
      }
    })
  }
}

export const initialState: AppState = {
  schemaVersion: SCHEMA_VERSION,
  onboardingComplete: false,
  settings: defaultSettings,
  plans: defaultPlans.map((plan) => ({ ...plan, day: undefined })),
  sessions: [],
  activeSession: null,
  records: [],
  weeklySchedule: cloneSchedule(defaultWeeklySchedule),
  scheduleOverrides: {},
  cardioSessions: [],
  activeCardioSession: null,
  trainingCycle: { anchorWeek: weekKey(), lengthWeeks: 8, acceptedWeeks: {} }
}

function normalizeTrainingCycle(cycle?: Partial<TrainingCycleState>): TrainingCycleState {
  return {
    anchorWeek: cycle?.anchorWeek ?? weekKey(),
    lengthWeeks: 8,
    acceptedWeeks: cycle?.acceptedWeeks ?? {},
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...initialState, weeklySchedule: cloneSchedule(defaultWeeklySchedule) }
    const parsed = JSON.parse(raw) as Partial<AppState>
    const fromSchemaVersion = parsed.schemaVersion ?? 0
    const overrides = Object.fromEntries(Object.entries(parsed.scheduleOverrides ?? {}).map(([key, value]) => [key, normalizeSchedule(value)]))
    const trainingCycle = normalizeTrainingCycle(parsed.trainingCycle)
    if (fromSchemaVersion < SCHEMA_VERSION) {
      const { [weekKey()]: _staleCurrentWeek, ...pastAcceptedWeeks } = trainingCycle.acceptedWeeks
      trainingCycle.acceptedWeeks = pastAcceptedWeeks
    }
    return {
      ...initialState,
      ...parsed,
      schemaVersion: SCHEMA_VERSION,
      settings: { ...defaultSettings, ...parsed.settings, weeklyGoal: 5 },
      plans: migratePlans(parsed.plans, fromSchemaVersion),
      weeklySchedule: normalizeSchedule(parsed.weeklySchedule),
      scheduleOverrides: overrides,
      cardioSessions: parsed.cardioSessions ?? [],
      activeCardioSession: parsed.activeCardioSession ?? null,
      trainingCycle
    }
  } catch {
    return { ...initialState, weeklySchedule: cloneSchedule(defaultWeeklySchedule) }
  }
}

export function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY)
}
