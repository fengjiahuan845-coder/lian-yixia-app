import type { AppState, TrainingCycleState, WeeklySchedule, WorkoutPlan } from '../types'
import { defaultPlans, defaultSettings, defaultWeeklySchedule } from '../data/defaults'
import { weekKey } from '../utils/date'

const STORAGE_KEY = 'lian-yixia-state-v1'
const SCHEMA_VERSION = 3

const cloneSchedule = (schedule: WeeklySchedule): WeeklySchedule => JSON.parse(JSON.stringify(schedule)) as WeeklySchedule

function migratePlans(plans?: WorkoutPlan[]) {
  const strengthPlans = (plans ?? []).filter((plan) => plan.exercises?.length)
  const merged = strengthPlans.length ? [...strengthPlans] : [...defaultPlans]
  defaultPlans.forEach((plan) => {
    if (!merged.some((item) => item.id === plan.id)) merged.push(plan)
  })
  return merged.map((plan) => ({ ...plan, day: undefined }))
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
    const overrides = Object.fromEntries(Object.entries(parsed.scheduleOverrides ?? {}).map(([key, value]) => [key, normalizeSchedule(value)]))
    return {
      ...initialState,
      ...parsed,
      schemaVersion: SCHEMA_VERSION,
      settings: { ...defaultSettings, ...parsed.settings, weeklyGoal: 5 },
      plans: migratePlans(parsed.plans),
      weeklySchedule: normalizeSchedule(parsed.weeklySchedule),
      scheduleOverrides: overrides,
      cardioSessions: parsed.cardioSessions ?? [],
      activeCardioSession: parsed.activeCardioSession ?? null,
      trainingCycle: normalizeTrainingCycle(parsed.trainingCycle)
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
