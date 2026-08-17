import { spawn } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const profile = await mkdtemp(join(tmpdir(),'lian-yixia-smoke-'))
const browser = spawn(edge,[
  '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',
  '--remote-debugging-port=9231',`--user-data-dir=${profile}`,'--window-size=390,844','about:blank',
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
  await evaluate(`(()=>{localStorage.setItem('lian-yixia-state-v1',JSON.stringify({onboardingComplete:true}));location.reload();return true})()`)
  await waitFor(`document.body.innerText.includes('采用本周建议')`,'cycle suggestion')
  await evaluate(`[...document.querySelectorAll('button')].find((button)=>button.innerText.includes('采用本周建议')).click()`)
  await waitFor(`document.body.innerText.includes('本周目标已确认')`,'accepted cycle target')
  await evaluate(`[...document.querySelectorAll('.bottom-nav button')].find((button)=>button.innerText.includes('计划')).click()`)
  await waitFor(`document.body.innerText.includes('这一轮会怎样推进')`,'cycle roadmap')
  await evaluate(`[...document.querySelectorAll('.bottom-nav button')].find((button)=>button.innerText.includes('今天')).click()`)
  await waitFor(`document.body.innerText.includes('开始力量训练')`,'today workout')
  await evaluate(`[...document.querySelectorAll('button')].find((button)=>button.innerText.includes('开始力量训练')).click()`)
  await waitFor(`document.body.innerText.includes('本周周期目标')`,'workout cycle target')
  const screenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false})
  await writeFile('cycle-mobile-smoke.png',Buffer.from(screenshot.data,'base64'))
  console.log('browser smoke passed: accept → roadmap → workout target')
} finally {
  try { await send('Browser.close') } catch { browser.kill() }
  socket?.close()
  await Promise.race([new Promise((resolve)=>browser.once('exit',resolve)),delay(2000)])
  for(let attempt=0;attempt<5;attempt++) {
    try { await rm(profile,{recursive:true,force:true}); break } catch { await delay(300) }
  }
}
