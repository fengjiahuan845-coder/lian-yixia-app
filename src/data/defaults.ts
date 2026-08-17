import type { AppSettings, WeeklySchedule, WorkoutPlan } from '../types'

export const defaultSettings: AppSettings = {
  nickname: '小练习生', weeklyGoal: 5, goals: ['整体塑形'], location: '健身房', experience: '1年以上',
  sound: true, vibration: true, unit: 'kg', defaultRestSeconds: 120
}

export const defaultPlans: WorkoutPlan[] = [
  { id:'glutes-a', day:1, name:'臀腿 A', emoji:'🍑', focus:'臀大肌 / 股四头肌', estimatedMinutes:'60–70', exercises:[
    {exerciseId:'barbell-hip-thrust',sets:4,repRange:'8–10'}, {exerciseId:'squat',sets:3,repRange:'8–10'},
    {exerciseId:'bulgarian-split-squat',sets:3,repRange:'10',perSide:true}, {exerciseId:'leg-press',sets:3,repRange:'10–12'},
    {exerciseId:'hip-abduction-seated',sets:3,repRange:'15–20'}, {exerciseId:'cable-kickback',sets:2,repRange:'12–15',perSide:true}
  ]},
  { id:'upper-pull', day:3, name:'背 + 肩 + 手臂', emoji:'🪽', focus:'背阔肌 / 肩部 / 手臂', estimatedMinutes:'65–75', exercises:[
    {exerciseId:'lat-pulldown',sets:3,repRange:'8–12'}, {exerciseId:'seated-row',sets:3,repRange:'8–12'},
    {exerciseId:'single-arm-pulldown',sets:3,repRange:'10–12'}, {exerciseId:'dumbbell-shoulder-press',sets:3,repRange:'8–10'},
    {exerciseId:'dumbbell-lateral-raise',sets:4,repRange:'12–15'}, {exerciseId:'face-pull',sets:3,repRange:'12–15'},
    {exerciseId:'bicep-curl',sets:2,repRange:'10–12'}, {exerciseId:'tricep-pushdown',sets:2,repRange:'10–12'}
  ]},
  { id:'glutes-b', day:5, name:'臀腿 B', emoji:'🍑', focus:'臀大肌 / 腘绳肌', estimatedMinutes:'60–70', exercises:[
    {exerciseId:'romanian-deadlift',sets:4,repRange:'8–10'}, {exerciseId:'hip-thrust',sets:3,repRange:'10–12'},
    {exerciseId:'reverse-lunge',sets:3,repRange:'10',perSide:true}, {exerciseId:'leg-curl',sets:3,repRange:'10–12'},
    {exerciseId:'back-extension',sets:3,repRange:'12–15'}, {exerciseId:'hip-abduction',sets:3,repRange:'15–20'}
  ]},
  { id:'upper-core', day:6, name:'上肢 + 核心', emoji:'💪', focus:'上肢综合 / 核心', estimatedMinutes:'55–65', exercises:[
    {exerciseId:'incline-dumbbell-press',sets:3,repRange:'8–12'}, {exerciseId:'assisted-pullup',sets:3,repRange:'8–12'},
    {exerciseId:'chest-supported-row',sets:3,repRange:'10–12'}, {exerciseId:'cable-lateral-raise',sets:3,repRange:'12–15'},
    {exerciseId:'reverse-fly',sets:3,repRange:'12–15'}, {exerciseId:'hanging-leg-raise',sets:3,repRange:'10–15'},
    {exerciseId:'cable-crunch',sets:3,repRange:'12–15'}
  ]},
  { id:'full-body-light', day:0, name:'轻量全身 + 弱项', emoji:'✨', focus:'全身激活 / 弱项强化', estimatedMinutes:'45–55', exercises:[
    {exerciseId:'leg-press',sets:3,repRange:'10–12'}, {exerciseId:'dumbbell-hip-thrust',sets:3,repRange:'10–12'},
    {exerciseId:'lat-pulldown',sets:3,repRange:'10–12'}, {exerciseId:'incline-dumbbell-press',sets:3,repRange:'10–12'},
    {exerciseId:'cable-lateral-raise',sets:2,repRange:'12–15'}, {exerciseId:'cable-crunch',sets:2,repRange:'12–15'}
  ]}
]

export const defaultWeeklySchedule: WeeklySchedule = { days: [
  { day:1, strengthPlanId:'glutes-a', cardio:[] },
  { day:2, strengthPlanId:null, cardio:[{id:'cardio-active-recovery',type:'incline-walk',durationMinutes:25,intensity:'low',timing:'standalone'}] },
  { day:3, strengthPlanId:'upper-pull', cardio:[] },
  { day:4, strengthPlanId:null, cardio:[] },
  { day:5, strengthPlanId:'glutes-b', cardio:[] },
  { day:6, strengthPlanId:'upper-core', cardio:[{id:'cardio-post-upper',type:'bike',durationMinutes:20,intensity:'moderate',timing:'post-strength'}] },
  { day:0, strengthPlanId:'full-body-light', cardio:[] }
]}

export const dayNames = ['周日','周一','周二','周三','周四','周五','周六']
export const encouragements = ['今天也动一动吧 ♡','练一点，也算赢。','小怪兽已经换好运动服了。','今天也去认真变强吧。']
