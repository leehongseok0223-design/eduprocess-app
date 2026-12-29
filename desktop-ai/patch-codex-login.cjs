'use strict'
const fs=require('node:fs')
const path=require('node:path')

module.exports=function patchCodexLogin(edit,files,ui){
  files.set('codex-login.cjs',fs.readFileSync(path.join(__dirname,'codex-login.cjs'),'utf8'))
  edit('main.cjs',[
    ["host = await startDesktopHost(path.join(__dirname,'dist'));",`const codexLogin = require('./codex-login.cjs').createCodexLogin({
    version:app.getVersion(),openExternal:url=>shell.openExternal(url),
    notify:success=>{
      if(win&&!win.isDestroyed())win.webContents.send('eduprocess:codex-login',success)
    }
  })
  host = await startDesktopHost(path.join(__dirname,'dist'),{codexLogin});`]
  ])
  edit('host.cjs',[
    ['function tk({clients:e=Q1()}={})','function tk({codexLogin,clients:e=Q1(YT,QT,codexLogin)}={})'],
    ['function Q1(e=YT,t=QT){','function Q1(e=YT,t=QT,codexLogin){'],
    ['c&&o==="codex"&&await(0,nn.mkdir)(si.codexHome,{recursive:!0});let p=c?o==="codex"?["login"]:["auth","login"]:[V1[o]];',
     `if(c&&o==="codex"){
       await(0,nn.mkdir)(si.codexHome,{recursive:true})
       return codexLogin.open(u,si.environment(o))
     }
     let p=c?["auth","login"]:[V1[o]];`],
    ['control:r,provider:i,close:()=>t.abort()', 'control:r,provider:i,close:()=>{codexLogin?.close();t.abort()}']
  ])
  edit('preload.cjs',[
    ["const request = action",`ipcRenderer.on('eduprocess:codex-login',(_event,success)=>{
    window.dispatchEvent(new Event(success?'eduprocess:codex-ready':'eduprocess:codex-failed'))
  })
  const request = action`]
  ])
  edit(ui,[
    ['async function w(S,A){if(m)return;v(S);',`R.useEffect(()=>{
      const ready=()=>y()
      const failed=()=>f(r("Codex 로그인이 완료되지 않았습니다. 로그인을 다시 눌러 주세요.","Codex sign-in did not finish. Select Sign in to try again."))
      window.addEventListener("eduprocess:codex-ready",ready)
      window.addEventListener("eduprocess:codex-failed",failed)
      return ()=>{
        window.removeEventListener("eduprocess:codex-ready",ready)
        window.removeEventListener("eduprocess:codex-failed",failed)
      }
    },[e])
    async function w(S,A){if(m)return;v(S);`],
    ['const E=S==="codex"?"codex login":"claude auth login";try{',
     `if(S==="codex"&&A==="login"){
       f("")
       try{
         await W8({assistant:S,action:A})
         f(r("브라우저에서 ChatGPT 로그인을 마쳐 주세요. 창을 다시 열려면 ‘로그인’을 누르세요.","Finish signing in to ChatGPT in your browser. Select Sign in again to reopen it."))
       }catch{
         f(r("Codex 로그인 창을 열 수 없습니다. 기본 브라우저와 Codex 설치 상태를 확인한 뒤 다시 시도해 주세요.","Could not open Codex sign-in. Check your default browser and Codex installation, then try again."))
       }finally{v(void 0)}
       return
     }
     const E=S==="codex"?"codex login":"claude auth login";try{`]
  ])
}
