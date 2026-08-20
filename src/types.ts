export type MuscleGroup = '臀部' | '腿部' | '背部' | '肩部' | '胸部' | '手臂' | '核心'

export interface Exercise {
  id: string
  name: string
  englishName: string
  category: MuscleGroup
  primaryMuscles: string[]
  type: '复合' | '孤立' | '核心'
  equipment: string
  suggestedReps: string
  restSeconds: number
  instructions: string
  commonMistakes: string[]
  cautions: string
  alternatives: string[]
}

export interface PlanExercise {
  exerciseId: string
  sets: number
  repRange: string
  perSide?: boolean
}

export type WorkoutSplit = 'glutes-quads' | 'back' | 'glutes-posterior' | 'chest-shoulders' | 'arms-core'

export interface WorkoutPlan {
  id: string
  day?: number
  name: string
  emoji: string
  focus: string
  estimatedMinutes: string
  exercises: PlanExercise[]
  restLabel?: string
  split?: WorkoutSplit
  splitLabel?: string
  primaryGroups?: MuscleGroup[]
}

export type CardioType = 'incline-walk' | 'bike' | 'elliptical' | 'stair-climber' | 'rower' | 'custom'
export type CardioIntensity = 'low' | 'moderate'
export type CardioTiming = 'standalone' | 'post-strength'

export interface CardioPrescription {
  id: string
  type: CardioType
  customName?: string
  durationMinutes: number
  intensity: CardioIntensity
  timing: CardioTiming
}

export interface DaySchedule {
  day: number
  strengthPlanId: string | null
  cardio: CardioPrescription[]
}

export interface WeeklySchedule {
  days: DaySchedule[]
}

export interface CardioSession {
  id: string
  prescriptionId: string
  date: string
  type: CardioType
  customName?: string
  targetMinutes: number
  durationMinutes: number
  intensity: CardioIntensity
  timing: CardioTiming
  status: 'active' | 'paused' | 'completed'
  elapsedSeconds: number
  startedAt: string
  lastResumedAt?: string
  completedAt?: string
}

export type RirValue = 0 | 1 | 2 | 3 | null

export interface WorkoutSet {
  id: string
  setNumber: number
  weight: number | null
  reps: number | null
  rir: RirValue
  completed: boolean
  completedAt?: string
}

export interface SessionExercise {
  exerciseId: string
  originalExerciseId?: string
  targetSets: number
  repRange: string
  targetRir?: string
  suggestedWeight?: number | null
  adjustmentReason?: string
  sets: WorkoutSet[]
}

export interface WorkoutSession {
  id: string
  planId: string
  planName: string
  splitLabel?: string
  date: string
  startedAt: string
  completedAt?: string
  status: 'active' | 'completed'
  lightMode: boolean
  exercises: SessionExercise[]
  durationMinutes: number
  volume: number
  prCount: number
  cycleNumber?: number
  cycleWeekNumber?: number
  cyclePhase?: CyclePhase
}

export type CyclePhase = 'foundation' | 'build' | 'intensify' | 'peak' | 'deload'

export interface WeeklyTask {
  id: string
  title: string
  description: string
  planId?: string
  categoryLabel?: string
}

export interface ExerciseTarget {
  planId: string
  exerciseId: string
  sets: number
  repRange: string
  targetRir: string
  suggestedWeight: number | null
  direction: 'increase' | 'maintain' | 'reduce' | 'baseline'
  reason: string
}

export interface CycleWeekPlan {
  weekKey: string
  cycleNumber: number
  weekNumber: number
  phase: CyclePhase
  title: string
  summary: string
  targetRir: string
  isDeload: boolean
  tasks: WeeklyTask[]
  exerciseTargets: ExerciseTarget[]
  acceptedMode?: 'recommended' | 'base'
  acceptedAt?: string
}

export interface TrainingCycleState {
  anchorWeek: string
  lengthWeeks: 8
  acceptedWeeks: Record<string, CycleWeekPlan>
}

export interface PersonalRecord {
  exerciseId: string
  maxWeight: number
  maxReps: number
  estimated1RM: number
  updatedAt: string
}

export interface AppSettings {
  nickname: string
  weeklyGoal: number
  goals: string[]
  location: string
  experience: string
  sound: boolean
  vibration: boolean
  unit: 'kg' | 'lb'
  defaultRestSeconds: number
}

export interface AppState {
  schemaVersion: number
  onboardingComplete: boolean
  settings: AppSettings
  plans: WorkoutPlan[]
  sessions: WorkoutSession[]
  activeSession: WorkoutSession | null
  records: PersonalRecord[]
  weeklySchedule: WeeklySchedule
  scheduleOverrides: Record<string, WeeklySchedule>
  cardioSessions: CardioSession[]
  activeCardioSession: CardioSession | null
  trainingCycle: TrainingCycleState
}
