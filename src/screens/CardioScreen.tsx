import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, HeartPulse, Pause, Play, Square } from 'lucide-react'
import { Monster } from '../components/Monster'
import { cardioElapsed, useAppStore } from '../store/AppStore'
import type { CardioType } from '../types'

const cardioLabels: Record<CardioType,string> = {
  'incline-walk':'坡度走', bike:'单车', elliptical:'椭圆机', 'stair-climber':'爬楼机', rower:'划船机', custom:'自定义有氧'
}

export function CardioScreen({ onExit, onComplete }: { onExit:()=>void; onComplete:()=>void }) {
  const { state, pauseCardio, resumeCardio, finishCardio, discardCardio } = useAppStore()
  const session=state.activeCardioSession
  const [,setTick]=useState(0)
  const alerted=useRef(false)
  useEffect(()=>{if(!session||session.status!=='active')return;const id=window.setInterval(()=>setTick((value)=>value+1),1000);return()=>window.clearInterval(id)},[session])
  if(!session)return null
  const elapsed=cardioElapsed(session)
  const target=session.targetMinutes*60
  const remaining=Math.max(0,target-elapsed)
  const progress=Math.min(1,elapsed/target)
  if(remaining===0&&!alerted.current){alerted.current=true;if(state.settings.vibration&&'vibrate'in navigator)navigator.vibrate([180,80,180]);if(state.settings.sound){try{const context=new AudioContext();const oscillator=context.createOscillator();const gain=context.createGain();oscillator.frequency.value=700;gain.gain.value=.07;oscillator.connect(gain);gain.connect(context.destination);oscillator.start();oscillator.stop(context.currentTime+.25)}catch{/* optional audio */}}}
  const minutes=Math.floor(remaining/60).toString().padStart(2,'0')
  const seconds=(remaining%60).toString().padStart(2,'0')
  const finish=()=>{finishCardio();onComplete()}
  return <main className="cardio-screen">
    <header><button className="icon-button" onClick={onExit}><ArrowLeft/></button><div><strong>有氧训练</strong><span>{session.timing==='post-strength'?'力量训练后':'独立完成'}</span></div><button className="icon-button" onClick={()=>{if(confirm('放弃这次有氧记录吗？')){discardCardio();onComplete()}}}><Square size={17}/></button></header>
    <section className="cardio-hero"><Monster mood={remaining?'fire':'celebrate'} size={132}/><p className="eyebrow">CARDIO TIME</p><h1>{session.customName||cardioLabels[session.type]}</h1><p>{session.intensity==='low'?'低强度，保持能自然说话的节奏':'中等强度，呼吸加快但仍可控制'}</p></section>
    <section className="cardio-timer-card"><div className="cardio-timer-ring" style={{'--progress':`${progress*360}deg`} as React.CSSProperties}><div><strong>{minutes}:{seconds}</strong><span>{remaining?'剩余时间':'目标完成'}</span></div></div><div className="cardio-target"><HeartPulse size={18}/><span>目标 {session.targetMinutes} 分钟</span><b>{Math.floor(elapsed/60)} 分钟已完成</b></div></section>
    <div className="cardio-controls">{remaining>0?<button className="primary-button" onClick={session.status==='active'?pauseCardio:resumeCardio}>{session.status==='active'?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}{session.status==='active'?'暂停':'继续'}</button>:<button className="primary-button" onClick={finish}><Check/>完成并保存</button>}<button className="soft-button" onClick={finish}>提前完成</button></div>
    <p className="cardio-save-note">计时状态会自动保存，关闭后可以继续。</p>
  </main>
}
