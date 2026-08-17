import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'

export function RestTimer({ seconds, sound, vibration, onClose }: { seconds: number; sound: boolean; vibration: boolean; onClose: () => void }) {
  const [remaining, setRemaining] = useState(seconds)
  const totalRef = useRef(seconds)
  useEffect(() => {
    if (remaining <= 0) {
      if (vibration && 'vibrate' in navigator) navigator.vibrate([180, 80, 180])
      if (sound) {
        try {
          const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
          const context = AudioContextClass ? new AudioContextClass() : null
          if (context) {
            const oscillator = context.createOscillator(); const gain = context.createGain()
            oscillator.frequency.value = 660; gain.gain.value = .08; oscillator.connect(gain); gain.connect(context.destination)
            oscillator.start(); oscillator.stop(context.currentTime + .25)
          }
        } catch { /* device may block audio */ }
      }
      const id = window.setTimeout(onClose, 800)
      return () => window.clearTimeout(id)
    }
    const id = window.setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearInterval(id)
  }, [remaining, onClose, sound, vibration])
  const minutes = Math.floor(remaining / 60).toString().padStart(2,'0')
  const secs = (remaining % 60).toString().padStart(2,'0')
  const progress = Math.max(0, remaining / totalRef.current)
  return <div className="timer-sheet" role="dialog" aria-label="组间休息计时器">
    <button className="icon-button timer-close" onClick={onClose} aria-label="关闭计时器"><X size={20}/></button>
    <div className="timer-label">休息一下</div>
    <div className="timer-ring" style={{ '--progress': `${progress * 360}deg` } as React.CSSProperties}>
      <div><strong>{minutes}:{secs}</strong><span>{remaining ? '慢慢呼吸' : '继续加油！'}</span></div>
    </div>
    <div className="timer-actions">
      <button className="soft-button" onClick={() => { setRemaining((v) => Math.max(0,v-30)); totalRef.current = Math.max(1,totalRef.current-30) }}><Minus size={17}/>30 秒</button>
      <button className="soft-button" onClick={() => { setRemaining((v) => v+30); totalRef.current += 30 }}><Plus size={17}/>30 秒</button>
    </div>
    <button className="text-button" onClick={onClose}>跳过休息</button>
  </div>
}
