import { useState } from 'react'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { Monster } from '../components/Monster'
import { useAppStore } from '../store/AppStore'

const goals = ['整体塑形','臀腿','增肌','力量','改善体态']
const locations = ['健身房','居家','两者都有']
const experiences = ['刚开始','6个月以内','6–12个月','1年以上','2年以上']

export function Onboarding() {
  const { completeOnboarding } = useAppStore()
  const [step, setStep] = useState(0)
  const [days, setDays] = useState(5)
  const [selectedGoals, setSelectedGoals] = useState<string[]>(['整体塑形'])
  const [location, setLocation] = useState('健身房')
  const [experience, setExperience] = useState('1年以上')
  const next = () => step === 4 ? completeOnboarding({ weeklyGoal:days, goals:selectedGoals, location, experience }) : setStep(step+1)
  const toggleGoal = (goal: string) => setSelectedGoals((current) => current.includes(goal) ? current.filter((item) => item !== goal) : [...current, goal])
  return <main className="onboarding page-shell">
    <div className="onboarding-progress">{[0,1,2,3,4].map((item) => <i key={item} className={item <= step ? 'filled':''}/>)}</div>
    {step > 0 && <button className="icon-button back-button" onClick={() => setStep(step-1)} aria-label="返回"><ChevronLeft/></button>}
    <section className="onboarding-content">
      {step === 0 && <><Monster size={190}/><p className="eyebrow">HELLO, TRAINING BUDDY</p><h1>欢迎来到<br/><em>练一下 ♡</em></h1><p>这是属于你的训练小本本。<br/>每次认真，都帮你记下来。</p></>}
      {step === 1 && <><Monster mood="ready" size={125}/><p className="eyebrow">你的节奏</p><h1>每周安排<br/>5 天力量</h1><p>另外加入 2 次有氧，训练日期以后可以自由交换。</p><div className="choice-row">{[5].map((n) => <button key={n} className={`number-choice ${days===n?'selected':''}`} onClick={() => setDays(n)}><strong>{n}</strong><span>天</span></button>)}</div></>}
      {step === 2 && <><p className="eyebrow">你的目标</p><h1>想认真变强的<br/>方向是？</h1><p>可以多选，我们会记住你的偏好。</p><div className="choice-grid">{goals.map((goal) => <button key={goal} className={selectedGoals.includes(goal)?'selected':''} onClick={() => toggleGoal(goal)}>{selectedGoals.includes(goal)&&<Check size={16}/>} {goal}</button>)}</div></>}
      {step === 3 && <><p className="eyebrow">训练地点</p><h1>平时会在哪里<br/>训练？</h1><p>动作替换时会优先考虑器械条件。</p><div className="stack-choices">{locations.map((item) => <button key={item} className={location===item?'selected':''} onClick={() => setLocation(item)}><span>{item==='健身房'?'🏋🏻':item==='居家'?'🏠':'✨'}</span>{item}<Check size={18}/></button>)}</div></>}
      {step === 4 && <><Monster mood="fire" size={125}/><p className="eyebrow">最后一步</p><h1>已经训练<br/>多久啦？</h1><div className="stack-choices compact">{experiences.map((item) => <button key={item} className={experience===item?'selected':''} onClick={() => setExperience(item)}>{item}<Check size={18}/></button>)}</div></>}
    </section>
    <button className="primary-button onboarding-next" onClick={next} disabled={step===2&&!selectedGoals.length}>{step===4?'开始训练 ♡':'继续'}<ChevronRight size={19}/></button>
  </main>
}
