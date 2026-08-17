import { useState } from 'react'
import { BottomNav, type Tab } from './components/BottomNav'
import { useAppStore } from './store/AppStore'
import { CompletionScreen } from './screens/CompletionScreen'
import { HistoryScreen } from './screens/HistoryScreen'
import { Onboarding } from './screens/Onboarding'
import { PlanScreen } from './screens/PlanScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { TodayScreen } from './screens/TodayScreen'
import { WorkoutScreen } from './screens/WorkoutScreen'
import { CardioScreen } from './screens/CardioScreen'
import type { CardioPrescription } from './types'

type View = 'tabs' | 'workout' | 'complete' | 'cardio'

export default function App() {
  const { state, startWorkout, discardWorkout, startCardio, discardCardio } = useAppStore()
  const [tab, setTab] = useState<Tab>('today')
  const [view, setView] = useState<View>(state.activeCardioSession ? 'cardio' : state.activeSession ? 'workout' : 'tabs')
  if (!state.onboardingComplete) return <Onboarding/>
  const openWorkout = (planId:string) => {
    if (state.activeSession && state.activeSession.planId !== planId) {
      if (!confirm(`“${state.activeSession.planName}”还没结束。要放弃它并开始新的训练吗？`)) { setView('workout'); return }
      discardWorkout()
      startWorkout(planId)
    } else if (!state.activeSession) startWorkout(planId)
    setView('workout')
  }
  const openCardio = (cardio:CardioPrescription) => {
    if(state.activeCardioSession&&state.activeCardioSession.prescriptionId!==cardio.id){
      if(!confirm('已有一项有氧正在计时，要放弃它并开始新的计划吗？')){setView('cardio');return}
      discardCardio()
      startCardio(cardio)
    }else if(!state.activeCardioSession)startCardio(cardio)
    setView('cardio')
  }
  if (view==='workout') return <WorkoutScreen onExit={()=>setView('tabs')} onComplete={()=>setView('complete')}/>
  if (view==='cardio') return <CardioScreen onExit={()=>setView('tabs')} onComplete={()=>{setView('tabs');setTab('today')}}/>
  if (view==='complete') return <CompletionScreen onDone={()=>{setView('tabs');setTab('today')}} onStartCardio={openCardio}/>
  return <div className="app-frame">
    {tab==='today'&&<TodayScreen onStart={openWorkout} onStartCardio={openCardio} onOpenPlan={()=>setTab('plan')}/>} 
    {tab==='plan'&&<PlanScreen onStart={openWorkout}/>} 
    {tab==='history'&&<HistoryScreen/>} 
    {tab==='profile'&&<ProfileScreen/>}
    <BottomNav active={tab} onChange={setTab}/>
  </div>
}
