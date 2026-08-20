import { spawn } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const profile = await mkdtemp(join(tmpdir(),'lian-yixia-smoke-'))
const [width,height] = (process.argv[2] ?? '390x844').split('x').map(Number)
const browser = spawn(edge,[
  '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',
  '--remote-debugging-port=9231',`--user-data-dir=${profile}`,`--window-size=${width},${height}`,'about:blank',
],{stdio:'ignore'})

const delay = (ms) => new Promise((resolve)=>setTimeout(resolve,ms))
let socket
let nextId = 0
const pending = new Map()

async function debuggerPage() {
  for(let attempt=0;attempt<40;attempt++) {
    try {
      const pages = await fetch('http://127.0.0.1:9231/json/list').then((response)=>response.json())
      const page = pages.find((item)=>item.type==='page'&&!item.url.startsWith('chrome-extension://'))
      if(page?.webSocketDebuggerUrl) return page
    } catch {}
    await delay(200)
  }
  throw new Error('Edge DevTools did not start')
}

function send(method,params={}) {
  const id=++nextId
  socket.send(JSON.stringify({id,method,params}))
  return new Promise((resolve,reject)=>pending.set(id,{resolve,reject}))
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})
  if(result.exceptionDetails) throw new Error(result.exceptionDetails.text)
  return result.result?.value
}

async function waitFor(expression,label) {
  for(let attempt=0;attempt<60;attempt++) {
    if(await evaluate(expression)) return
    await delay(150)
  }
  const snapshot = await evaluate(`({url:location.href,text:document.body.innerText.slice(0,500),storage:localStorage.getItem('lian-yixia-state-v1')})`)
  throw new Error(`Timed out waiting for ${label}: ${JSON.stringify(snapshot)}`)
}

try {
  const page=await debuggerPage()
  socket=new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true})})
  socket.addEventListener('message',(event)=>{
    const message=JSON.parse(event.data)
    if(!message.id)return
    const request=pending.get(message.id)
    if(!request)return
    pending.delete(message.id)
    if(message.error)request.reject(new Error(message.error.message));else request.resolve(message.result)
  })
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Page.navigate',{url:'http://127.0.0.1:4173/'})
  await waitFor(`document.readyState==='complete'`,'initial page')
  await evaluate(`(()=>{
    const now=new Date();const day=now.getDay()||7;const monday=new Date(now);monday.setHours(12,0,0,0);monday.setDate(now.getDate()-day+1);const currentWeek=[monday.getFullYear(),String(monday.getMonth()+1).padStart(2,'0'),String(monday.getDate()).padStart(2,'0')].join('-');
    const activeSession={id:'active-legacy',planId:'upper-core',planName:'上肢 + 核心',date:'2026-08-19',startedAt:'2026-08-19T10:00:00.000Z',status:'active',lightMode:false,durationMinutes:0,volume:0,prCount:0,exercises:[{exerciseId:'incline-dumbbell-press',targetSets:1,repRange:'8–12',sets:[{id:'legacy-set',setNumber:1,weight:10,reps:null,rir:null,completed:false}]}]};
    const completedSession={...activeSession,id:'history-legacy',planName:'旧版上肢训练',status:'completed',completedAt:'2026-08-18T11:00:00.000Z',exercises:[]};
    localStorage.setItem('lian-yixia-state-v1',JSON.stringify({schemaVersion:4,onboardingComplete:true,plans:[{id:'upper-core',name:'上肢 + 核心',emoji:'💪',focus:'上肢综合',estimatedMinutes:'55–65',exercises:[{exerciseId:'incline-dumbbell-press',sets:3,repRange:'8–12'}]}],sessions:[completedSession],activeSession,records:[{exerciseId:'incline-dumbbell-press',maxWeight:10,maxReps:10,estimated1RM:13.3,updatedAt:'2026-08-18T11:00:00.000Z'}],cardioSessions:[{id:'cardio-old',prescriptionId:'cardio-old',date:'2026-08-18',type:'bike',targetMinutes:20,durationMinutes:20,intensity:'low',timing:'standalone',status:'completed',elapsedSeconds:1200,startedAt:'2026-08-18T09:00:00.000Z'}],trainingCycle:{anchorWeek:'2026-01-05',lengthWeeks:8,acceptedWeeks:{[currentWeek]:{weekKey:currentWeek},'2026-08-10':{weekKey:'2026-08-10'}}}}));location.reload();return true})()`)
  await waitFor(`JSON.parse(localStorage.getItem('lian-yixia-state-v1')).schemaVersion===5`,'schema migration')
  const migrated=await evaluate(`(()=>{const state=JSON.parse(localStorage.getItem('lian-yixia-state-v1'));return {names:state.plans.slice(0,5).map((plan)=>plan.name),sets:state.plans.slice(0,5).map((plan)=>plan.exercises.reduce((sum,item)=>sum+item.sets,0)),history:state.sessions[0]?.planName,active:state.activeSession?.planName,records:state.records.length,cardio:state.cardioSessions.length,accepted:Object.keys(state.trainingCycle.acceptedWeeks)}})()`)
  if(JSON.stringify(migrated.names)!==JSON.stringify(['臀腿 A','背部','臀腿 B','胸部 + 肩部','手臂 + 核心'])||JSON.stringify(migrated.sets)!==JSON.stringify([16,16,16,17,16])||migrated.history!=='旧版上肢训练'||migrated.active!=='上肢 + 核心'||migrated.records!==1||migrated.cardio!==1||migrated.accepted.length!==1||!migrated.accepted.includes('2026-08-10')) throw new Error(`Migration assertions failed: ${JSON.stringify(migrated)}`)
  await evaluate(`(()=>{const state=JSON.parse(localStorage.getItem('lian-yixia-state-v1'));state.activeSession=null;localStorage.setItem('lian-yixia-state-v1',JSON.stringify(state));location.reload();return true})()`)
  await waitFor(`!!document.querySelector('.cycle-card-summary')`,'compact cycle summary')
  await evaluate(`document.querySelector('.cycle-card-summary').click()`)
  await waitFor(`document.body.innerText.includes('采用本周建议')`,'cycle suggestion')
  await evaluate(`[...document.querySelectorAll('button')].find((button)=>button.innerText.includes('采用本周建议')).click()`)
  await waitFor(`document.body.innerText.includes('本周目标已确认')`,'accepted cycle target')
  await evaluate(`[...document.querySelectorAll('.bottom-nav button')].find((button)=>button.innerText.includes('计划')).click()`)
  await waitFor(`!!document.querySelector('.plan-screen .cycle-card-summary')`,'plan cycle summary')
  const compactHeight=await evaluate(`document.querySelector('.plan-screen .cycle-card').getBoundingClientRect().height`)
  if(compactHeight>90) throw new Error(`Compact cycle card is too tall: ${compactHeight}px`)
  const planScreenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false})
  await writeFile('plan-mobile-smoke.png',Buffer.from(planScreenshot.data,'base64'))
  await evaluate(`document.querySelector('.plan-screen .cycle-card-summary').click()`)
  await waitFor(`document.body.innerText.includes('这一轮会怎样推进')`,'cycle roadmap')
  await waitFor(`['臀腿 A','背部','臀腿 B','胸部 + 肩部','手臂 + 核心'].every((name)=>document.body.innerText.includes(name))`,'five-day split')
  await waitFor(`document.querySelector('.plan-hero-header img')?.complete===true`,'fitness illustration')
  await evaluate(`(()=>{const card=[...document.querySelectorAll('.day-plan')].find((item)=>item.innerText.includes('背部'));if(!card)return false;card.querySelector('.day-plan-head').click();return true})()`)
  await waitFor(`[...document.querySelectorAll('.day-plan')].some((item)=>item.innerText.includes('背部')&&item.innerText.includes('开始这套训练'))`,'back plan details')
  await evaluate(`(()=>{const card=[...document.querySelectorAll('.day-plan')].find((item)=>item.innerText.includes('背部'));card.querySelector('.plan-start').click();return true})()`)
  await waitFor(`document.body.innerText.includes('今日主练 · 背部')&&document.body.innerText.includes('高位下拉')`,'clear workout split')
  const screenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false})
  await writeFile('cycle-mobile-smoke.png',Buffer.from(screenshot.data,'base64'))
  console.log(`browser smoke passed (${width}x${height}): v4 migration → balanced split → labeled workout`)
} finally {
  try { await send('Browser.close') } catch { browser.kill() }
  socket?.close()
  await Promise.race([new Promise((resolve)=>browser.once('exit',resolve)),delay(2000)])
  for(let attempt=0;attempt<5;attempt++) {
    try { await rm(profile,{recursive:true,force:true}); break } catch { await delay(300) }
  }
}
