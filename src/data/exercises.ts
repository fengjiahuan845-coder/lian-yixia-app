import type { Exercise } from '../types'

const exercise = (
  id: string, name: string, englishName: string, category: Exercise['category'],
  primaryMuscles: string[], type: Exercise['type'], equipment: string,
  suggestedReps: string, restSeconds: number, alternatives: string[] = []
): Exercise => ({
  id, name, englishName, category, primaryMuscles, type, equipment, suggestedReps, restSeconds, alternatives,
  instructions: '保持核心稳定，用目标肌群控制完成全程动作，离心阶段不要急。',
  commonMistakes: ['借力过多', '动作幅度不足', '呼吸节奏混乱'],
  cautions: '出现尖锐疼痛时立即停止；重量应以动作标准为前提。'
})

export const exercises: Exercise[] = [
  exercise('barbell-hip-thrust','杠铃臀推','Barbell Hip Thrust','臀部',['臀大肌'],'复合','杠铃','8–10',120,['smith-hip-thrust','machine-hip-thrust','dumbbell-hip-thrust']),
  exercise('smith-hip-thrust','史密斯臀推','Smith Hip Thrust','臀部',['臀大肌'],'复合','史密斯机','8–12',120,['barbell-hip-thrust','machine-hip-thrust']),
  exercise('machine-hip-thrust','臀推机','Hip Thrust Machine','臀部',['臀大肌'],'复合','臀推机','8–12',120,['barbell-hip-thrust','smith-hip-thrust']),
  exercise('dumbbell-hip-thrust','哑铃臀推','Dumbbell Hip Thrust','臀部',['臀大肌'],'复合','哑铃','10–15',90,['barbell-hip-thrust']),
  exercise('squat','深蹲','Back Squat','腿部',['股四头肌','臀大肌'],'复合','杠铃','8–10',150,['leg-press','reverse-lunge']),
  exercise('bulgarian-split-squat','保加利亚分腿蹲','Bulgarian Split Squat','腿部',['臀大肌','股四头肌'],'复合','哑铃','10 / 每侧',120,['reverse-lunge','leg-press']),
  exercise('leg-press','腿举','Leg Press','腿部',['股四头肌','臀大肌'],'复合','腿举机','10–12',120,['squat','bulgarian-split-squat']),
  exercise('hip-abduction-seated','坐姿髋外展','Seated Hip Abduction','臀部',['臀中肌'],'孤立','髋外展机','15–20',60,['hip-abduction']),
  exercise('cable-kickback','绳索后踢腿','Cable Kickback','臀部',['臀大肌'],'孤立','绳索','12–15 / 每侧',60,['hip-abduction']),
  exercise('lat-pulldown','高位下拉','Lat Pulldown','背部',['背阔肌'],'复合','绳索器械','8–12',90,['assisted-pullup','single-arm-pulldown']),
  exercise('seated-row','坐姿划船','Seated Cable Row','背部',['背阔肌','菱形肌'],'复合','绳索器械','8–12',90,['chest-supported-row']),
  exercise('single-arm-pulldown','单臂高位下拉','Single Arm Pulldown','背部',['背阔肌'],'孤立','绳索','10–12',75,['lat-pulldown']),
  exercise('single-arm-dumbbell-row','单臂哑铃划船','Single Arm Dumbbell Row','背部',['背阔肌','菱形肌'],'复合','哑铃','10–12 / 每侧',90,['seated-row','chest-supported-row']),
  exercise('straight-arm-pulldown','直臂下压','Straight Arm Pulldown','背部',['背阔肌'],'孤立','绳索','12–15',60,['single-arm-pulldown','lat-pulldown']),
  exercise('dumbbell-shoulder-press','哑铃肩推','Dumbbell Shoulder Press','肩部',['三角肌前束'],'复合','哑铃','8–10',90,['cable-lateral-raise']),
  exercise('dumbbell-lateral-raise','哑铃侧平举','Dumbbell Lateral Raise','肩部',['三角肌中束'],'孤立','哑铃','12–15',60,['cable-lateral-raise']),
  exercise('face-pull','面拉','Face Pull','肩部',['三角肌后束','肩袖'],'孤立','绳索','12–15',60,['reverse-fly']),
  exercise('bicep-curl','二头弯举','Bicep Curl','手臂',['肱二头肌'],'孤立','哑铃','10–12',60,[]),
  exercise('hammer-curl','锤式弯举','Hammer Curl','手臂',['肱二头肌','肱肌'],'孤立','哑铃','10–12',60,['bicep-curl']),
  exercise('tricep-pushdown','绳索下压','Tricep Pushdown','手臂',['肱三头肌'],'孤立','绳索','10–12',60,['overhead-cable-tricep-extension']),
  exercise('overhead-cable-tricep-extension','过顶绳索臂屈伸','Overhead Cable Tricep Extension','手臂',['肱三头肌长头'],'孤立','绳索','10–12',60,['tricep-pushdown']),
  exercise('romanian-deadlift','罗马尼亚硬拉','Romanian Deadlift','腿部',['腘绳肌','臀大肌'],'复合','杠铃','8–10',150,['leg-curl']),
  exercise('hip-thrust','臀推','Hip Thrust','臀部',['臀大肌'],'复合','器械 / 杠铃','10–12',120,['barbell-hip-thrust','smith-hip-thrust']),
  exercise('reverse-lunge','反向箭步蹲','Reverse Lunge','腿部',['臀大肌','股四头肌'],'复合','哑铃','10 / 每侧',120,['bulgarian-split-squat']),
  exercise('leg-curl','腿弯举','Leg Curl','腿部',['腘绳肌'],'孤立','腿弯举机','10–12',75,['romanian-deadlift']),
  exercise('back-extension','45° 背伸（臀主导）','45° Back Extension','臀部',['臀大肌','腘绳肌'],'复合','背伸凳','12–15',75,['romanian-deadlift']),
  exercise('hip-abduction','髋外展','Hip Abduction','臀部',['臀中肌'],'孤立','器械 / 弹力带','15–20',60,['hip-abduction-seated']),
  exercise('incline-dumbbell-press','上斜哑铃卧推','Incline Dumbbell Press','胸部',['胸大肌上束'],'复合','哑铃','8–12',90,['flat-dumbbell-press']),
  exercise('flat-dumbbell-press','平板哑铃卧推','Flat Dumbbell Press','胸部',['胸大肌'],'复合','哑铃','8–12',90,['incline-dumbbell-press','cable-fly']),
  exercise('cable-fly','绳索夹胸','Cable Fly','胸部',['胸大肌'],'孤立','绳索','12–15',60,['flat-dumbbell-press','incline-dumbbell-press']),
  exercise('assisted-pullup','辅助引体 / 高位下拉','Assisted Pull-up','背部',['背阔肌'],'复合','辅助引体机','8–12',90,['lat-pulldown']),
  exercise('chest-supported-row','胸托划船','Chest Supported Row','背部',['背阔肌','菱形肌'],'复合','哑铃 / 器械','10–12',90,['seated-row']),
  exercise('cable-lateral-raise','绳索侧平举','Cable Lateral Raise','肩部',['三角肌中束'],'孤立','绳索','12–15',60,['dumbbell-lateral-raise']),
  exercise('reverse-fly','反向飞鸟','Reverse Fly','肩部',['三角肌后束'],'孤立','哑铃 / 器械','12–15',60,['face-pull']),
  exercise('hanging-leg-raise','悬垂举腿','Hanging Leg Raise','核心',['腹直肌'],'核心','单杠','10–15',60,['cable-crunch']),
  exercise('cable-crunch','绳索卷腹','Cable Crunch','核心',['腹直肌'],'核心','绳索','12–15',60,['hanging-leg-raise'])
]

export const exerciseMap = new Map(exercises.map((item) => [item.id, item]))
