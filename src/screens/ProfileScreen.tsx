import { BellRing, ChevronRight, Database, Dumbbell, Info, Ruler, Settings2, Trophy, Volume2, Waves } from 'lucide-react'
import { Monster } from '../components/Monster'
import { useAppStore } from '../store/AppStore'
import { localDateKey } from '../utils/date'

export function ProfileScreen() {
  const { state, updateSettings, resetAllData } = useAppStore()
  const currentMonth = localDateKey().slice(0,7)
  const monthCount = state.sessions.filter((s)=>s.date.startsWith(currentMonth)).length
  const totalPr = state.records.length
  const rows = [
    {Icon:Settings2,label:'默认休息时间',value:`${state.settings.defaultRestSeconds/60} 分钟`,action:()=>updateSettings({defaultRestSeconds:state.settings.defaultRestSeconds===120?90:120})},
    {Icon:Volume2,label:'提示音',value:state.settings.sound?'开启':'关闭',action:()=>updateSettings({sound:!state.settings.sound})},
    {Icon:Waves,label:'震动',value:state.settings.vibration?'开启':'关闭',action:()=>updateSettings({vibration:!state.settings.vibration})},
    {Icon:Ruler,label:'重量单位',value:state.settings.unit,action:()=>updateSettings({unit:state.settings.unit==='kg'?'lb':'kg'})},
  ]
  return <main className="screen profile-screen">
    <header className="profile-hero"><div className="profile-avatar"><Monster mood={totalPr?'pr':'ready'} size={105}/></div><div><p className="eyebrow">MY TRAINING BOOK</p><h1>{state.settings.nickname}</h1><p>{state.settings.goals.join(' · ')}</p></div></header>
    <section className="profile-stats"><div><strong>{monthCount}</strong><span>本月训练</span></div><div><strong>{state.sessions.length}</strong><span>累计训练</span></div><div><strong>{totalPr}</strong><span>PR 动作</span></div></section>
    <section className="settings-card"><h2>训练设置</h2>{rows.map(({Icon,label,value,action})=><button key={label} onClick={action}><span className="setting-icon"><Icon size={18}/></span><span>{label}</span><small>{value}</small><ChevronRight size={17}/></button>)}</section>
    <section className="settings-card"><h2>更多</h2><button><span className="setting-icon"><Dumbbell size={18}/></span><span>训练计划</span><ChevronRight size={17}/></button><button><span className="setting-icon"><Trophy size={18}/></span><span>个人纪录</span><small>{totalPr} 项</small><ChevronRight size={17}/></button><button><span className="setting-icon"><Database size={18}/></span><span>数据管理</span><ChevronRight size={17}/></button><button><span className="setting-icon"><Info size={18}/></span><span>关于练一下</span><small>v0.1</small><ChevronRight size={17}/></button></section>
    <div className="privacy-note"><BellRing size={17}/><p>所有数据仅保存在当前浏览器中。清除浏览器数据前，请留意备份。</p></div>
    <button className="danger-link" onClick={()=>{if(confirm('确定要清空所有训练记录和设置吗？此操作无法撤销。'))resetAllData()}}>清空本地数据</button>
  </main>
}
