'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
module.exports=function patchLocal(files,ui,css,dst){
  function replace(file,from,to){
    const source=files.get(file)
    assert.equal(source.split(from).length,2,from)
    files.set(file,source.replace(from,()=>to))
  }
  function block(file,from,until,code){
    const s=files.get(file),start=s.indexOf(from),end=s.indexOf(until,start+from.length)
    assert(start>=0&&end>start&&end-start<1800,from)
    replace(file,s.slice(start,end),code)
  }
  fs.copyFileSync(path.join(__dirname,'local-ai.cjs'),path.join(dst,'local-ai.cjs'))
  block('main.cjs','async function checkModel(){','function installMenu(){',`
const localAI=require('./local-ai.cjs')
localAI.init(profile)
async function checkModel(){
  const {config}=await localAI.handle('settings')
  const ok=config&&(await localAI.handle('list',config.port)).models?.includes(config.model)
  if(win&&!win.isDestroyed())void dialog.showMessageBox(win,{
    type:ok?'info':'warning',buttons:['확인'],
    message:!config?'연결한 로컬 AI가 없습니다.':ok?'로컬 모델을 확인했습니다.':'모델 목록을 확인할 수 없습니다.',
    detail:config?config.model+' · 127.0.0.1:'+config.port:'내 AI 연결에서 이 컴퓨터의 모델을 선택하세요.'
  })
}
`)
  files.set('main.cjs',files.get('main.cjs').replaceAll('Qwen 상태 확인','로컬 AI 상태 확인'))
  replace('main.cjs','const installClient =',`ipcMain.handle('eduprocess:local-model',(event,action,port,model)=>{
    if(!trusted(event.sender)||event.senderFrame!==event.sender.mainFrame)return {error:'blocked'}
    return localAI.handle(action,port,model)
  })
  const installClient =`)
  replace('preload.cjs',"contextBridge.exposeInMainWorld('eduInstallClient'",`contextBridge.exposeInMainWorld('eduLocalAI',(action,port,model)=>ipcRenderer.invoke('eduprocess:local-model',action,port,model))
  contextBridge.exposeInMainWorld('eduInstallClient'`)
  const host='host.cjs'
  files.set(host,require('./patch-identity.cjs')(files.get(host)))
  replace(host,'function c(d){if(d!==void 0&&d!==o)throw new Error("unexpected-local-model")}',
    'function c(d,expected){if(d!==void 0&&d!==expected)throw new Error("unexpected-local-model")}')
  replace(host,'let v=[{role:"system",content:[f.systemInstruction,s,',
    'const selectedLocal=require("./local-ai.cjs").current();let v=[{role:"system",content:[f.systemInstruction,s.replace(JSON.stringify(o),()=>JSON.stringify(selectedLocal.model)),')
  replace(host,'k={model:o,messages:v,','k={model:selectedLocal.model,messages:v,')
  replace(host,'chat_template_kwargs:{enable_thinking:!1}','.../qwen/i.test(selectedLocal.model)?{chat_template_kwargs:{enable_thinking:!1}}:{}')
  replace(host,'http://127.0.0.1:${o===nt?18084:1234}/v1/chat/completions','${selectedLocal.url}')
  replace(host,'c(P.model),P.error','c(P.model,selectedLocal.model),P.error')
  replace(host,'c(C.model);let R=C.choices','c(C.model,selectedLocal.model);let R=C.choices')

  replace(host,'b!=="http://127.0.0.1:18084/v1/chat/completions"','b!==require("./local-ai.cjs").current().url')
  for(const file of [host,ui])files.set(file,files.get(file).replaceAll('Qwen4-local','Local AI').replaceAll('Qwen','로컬 AI').replaceAll('로컬 AI을','로컬 AI를').replaceAll('로컬 AI on the service','local AI on the service').replaceAll('로컬 AI on this computer','local AI on this computer').replaceAll('with 로컬 AI','with local AI'))
  block(ui,'if(fh(e)||e==="manual"||e==="qwen")','}catch{}return"manual"',
    'if(fh(e)||e==="manual"||e==="qwen"&&localStorage.getItem("edu.local.configured")==="1")return e')
  replace(ui,'e==="qwen"?"로컬 AI":t?', 'e==="qwen"?(t?"Local AI":"로컬 AI"):t?')
  replace(ui,'function yZ({en:e,close:t,choose:n})',require('./local-ui.cjs').toString()+'\nfunction yZ({en:e,close:t,choose:n})')
  block(ui,'u.jsxs("div",{className:"ep-ai-row","data-assistant":"qwen"', 'u.jsxs("div",{className:"ep-ai-row","data-assistant":"manual"',
    'u.jsx(LocalModel,{en:e,active:s==="qwen",choose:tool=>{try{localStorage.setItem("edu.local.configured",tool==="qwen"?"1":"0")}catch{}n(tool)}}),')
  files.set(css,files.get(css)+`
#root .ep-local-settings{display:grid;gap:10px;border-top:1px solid var(--line);background:#f6fafc;padding:14px;color:var(--dim);font-size:13px}
#root .ep-local-settings>div{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#root .ep-local-settings :is(input,select){padding:6px;color:var(--ink);background:white;border:1px solid #bfd4e0;border-radius:7px;font:inherit}
#root .ep-local-settings input{width:82px;margin-left:4px}
#root .ep-local-settings select{width:100%;min-width:0}
#root .ep-local-settings small{font-size:13px}
#root .ep-local-settings:has(select)>div:last-child button:first-child{background:#215579;color:white}
`)
}
