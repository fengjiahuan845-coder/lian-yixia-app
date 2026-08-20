import type { AppSettings, WeeklySchedule, WorkoutPlan } from '../types'

export const defaultSettings: AppSettings = {
  nickname: '小练习生', weeklyGoal: 5, goals: ['整体塑形'], location: '健身房', experience: '1年以上',
  sound: true, vibration: true, unit: 'kg', defaultRestSeconds: 120
}

export const defaultPlans: WorkoutPlan[] = [
  { id:'glutes-a', day:1, name:'臀腿 A', emoji:'🍑', focus:'臀部塑形 / 股四头肌', split:'glutes-quads', splitLabel:'臀部 + 股四头肌', primaryGroups:['臀部','腿部'], estimatedMinutes:'60–70', exercises:[
    {exerciseId:'barbell-hip-thrust',sets:4,repRange:'8–10'}, {exerciseId:'squat',sets:3,repRange:'8–10'},
    {exerciseId:'bulgarian-split-squat',sets:3,repRange:'10',perSide:true}, {exerciseId:'leg-press',sets:3,repRange:'10–12'},
    {exerciseId:'hip-abduction-seated',sets:3,repRange:'15–20'}, {exerciseId:'cable-kickback',sets:2,repRange:'12–15',perSide:true}
  ]},
  { id:'upper-pull', day:3, name:'背部', emoji:'🪽', focus:'背阔肌 / 中背厚度', split:'back', splitLabel:'背部', primaryGroups:['背部'], estimatedMinutes:'60–70', exercises:[
    {exerciseId:'lat-pulldown',sets:3,repRange:'8–12'}, {exerciseId:'seated-row',sets:3,repRange:'8–12'},
    {exerciseId:'single-arm-dumbbell-row',sets:3,repRange:'10–12',perSide:true}, {exerciseId:'chest-supported-row',sets:3,repRange:'10–12'},
    {exerciseId:'straight-arm-pulldown',sets:3,repRange:'12–15'}, {exerciseId:'face-pull',sets:3,repRange:'12–15'}
  ]},
  { id:'glutes-b', day:5, name:'臀腿 B', emoji:'🍑', focus:'臀部塑形 / 腘绳肌后侧链', split:'glutes-posterior', splitLabel:'臀部 + 后侧链', primaryGroups:['臀部','腿部'], estimatedMinutes:'60–70', exercises:[
    {exerciseId:'romanian-deadlift',sets:4,repRange:'8–10'}, {exerciseId:'hip-thrust',sets:3,repRange:'10–12'},
    {exerciseId:'reverse-lunge',sets:3,repRange:'10',perSide:true}, {exerciseId:'leg-curl',sets:3,repRange:'10–12'},
    {exerciseId:'back-extension',sets:3,repRange:'12–15'}, {exerciseId:'hip-abduction',sets:3,repRange:'15–20'}
  ]},
  { id:'upper-core', day:6, name:'胸部 + 肩部', emoji:'🫶', focus:'胸大肌 / 三角肌', split:'chest-shoulders', splitLabel:'胸部 + 肩部', primaryGroups:['胸部','肩部'], estimatedMinutes:'60–70', exercises:[
    {exerciseId:'incline-dumbbell-press',sets:3,repRange:'8–12'}, {exerciseId:'flat-dumbbell-press',sets:3,repRange:'8–12'},
    {exerciseId:'cable-fly',sets:3,repRange:'12–15'}, {exerciseId:'dumbbell-shoulder-press',sets:3,repRange:'8–10'},
    {exerciseId:'dumbbell-lateral-raise',sets:4,repRange:'12–15'}, {exerciseId:'reverse-fly',sets:3,repRange:'12–15'}
  ]},
  { id:'full-body-light', day:0, name:'手臂 + 核心', emoji:'💪', focus:'肱二头肌 / 肱三头肌 / 腹部', split:'arms-core', splitLabel:'手臂 + 核心', primaryGroups:['手臂','核心'], estimatedMinutes:'50–60', exercises:[
    {exerciseId:'bicep-curl',sets:3,repRange:'10–12'}, {exerciseId:'hammer-curl',sets:3,repRange:'10–12'},
    {exerciseId:'tricep-pushdown',sets:3,repRange:'10–12'}, {exerciseId:'overhead-cable-tricep-extension',sets:3,repRange:'10–12'},
    {exerciseId:'hanging-leg-raise',sets:3,repRange:'10–15'}, {exerciseId:'cable-crunch',sets:3,repRange:'12–15'}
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
