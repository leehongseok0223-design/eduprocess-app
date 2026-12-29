'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const src = path.resolve(process.argv[2])
const dst = path.resolve(process.argv[3])
assert.notEqual(fs.realpathSync(src),fs.realpathSync(dst),'Use a separate preview copy')
const pkg = require(path.join(src,'package.json'))
assert.equal(pkg.version,'1.3.2')
assert(['win32-x64','darwin-arm64','darwin-x64'].includes(pkg.target))
assert(['preview','stable'].includes(pkg.updateChannel),'Use the original 1.3.2 direct package, including its updater')
assert.deepEqual(require(path.join(dst,'package.json')),pkg)
const store = process.argv[4] === '--store'
const release = store || process.argv[4] === '--release'
if(store)assert.equal(pkg.target,'win32-x64')
const files = require('./renderer.cjs')(src,dst,store)
// A preview contains the same changes as the release. Reporting the unpatched
// base version makes it offer to install its own build again.
const version = fs.readFileSync(path.join(__dirname,'release.iss'),'utf8').match(/^AppVersion=(\d+\.\d+\.\d+)$/m)[1]
files.set('package.json',JSON.stringify({...pkg,version,updateChannel:store?'store':pkg.updateChannel}))
function edit(name, pairs) {
  let code = files.get(name) ?? fs.readFileSync(path.join(src,name),'utf8')
  for (const [before,after] of pairs) {
    assert.equal(code.split(before).length,2,'Unexpected build: '+before)
    code = code.replace(before,()=>after)
  }
  files.set(name,code)
}
edit('main.cjs',[
  ...(release ? [] : [["'Eduprocess Desktop'","'Eduprocess AI Preview'"]]),
  ["ipcMain.handle('eduprocess:results',",`const installClient = require('./client.cjs').installer()
  ipcMain.handle('eduprocess:install-client',async(event,tool)=>{
    if(!trusted(event.sender)||event.senderFrame!==event.sender.mainFrame) return 'blocked'
    return installClient(tool)
  })
  ipcMain.handle('eduprocess:results',`]
])
edit('preload.cjs',[
  ["const request = action",`contextBridge.exposeInMainWorld('eduInstallClient',tool=>ipcRenderer.invoke('eduprocess:install-client',tool))
  const request = action`]
])
edit('host.cjs',[
  ['K1=e=>e.toLowerCase()', 'K1=e=>e.endsWith("codex-x86_64-pc-windows-msvc.exe")||e.toLowerCase()'],
  ['for(let n of t)try{let r=await(0,nn.stat)(n);if(tn){if(r.isFile()&&/\\.exe$/i.test(n))return n;continue}if(r.isFile()&&(r.uid===0||r.uid===process.getuid?.())&&!(r.mode&18)&&r.mode&73)return n}catch{}', 'return require("./client.cjs").resolveClient(e,t,QT,XT[e]);'],
  ['let u=await t(a,o==="claude"?["auth"', 'try{let u=await t(a,o==="claude"?["auth"'],
  ['"unavailable",version:l}}catch{return{status:"unavailable"}}}', '"unavailable",version:l}}catch{return{status:"unavailable",version:l}}}catch{return{status:"unavailable"}}}']
])
edit('dist/assets/DesktopLanding-fYfNPRj7.js',[
  ['function Be({samples:q,onSample:H})',require('./preprocessing-example.cjs').toString()+'\nfunction Be({samples:q,onSample:H})'],
  ['s.jsxs("button",{type:"button",className:"dh-primary","aria-keyshortcuts":',
   's.jsxs("div",{className:"dh-upload-actions",children:[s.jsxs("button",{type:"button",className:"dh-primary","aria-keyshortcuts":'],
  ['?"Ctrl+O":"⌘O"})]})]}),r&&M',`?"Ctrl+O":"⌘O"})]}),
    s.jsxs("button",{type:"button",className:"dh-outline",disabled:l,"data-sample":"preprocessing",
      title:a("가상 학습 기록으로 결측치와 중복 행을 찾아보세요.","Practice finding missing values and duplicate rows in synthetic learning records."),
      onClick:event=>{
        event.stopPropagation()
        E(new File([preprocessingExample(h)],a("전처리 예제 100행.csv","Preprocessing example 100 rows.csv"),{type:"text/csv"}))
      },
      children:[s.jsx(he,{size:17,"aria-hidden":"true"}),a("100행 예제 열기","Open 100-row example")]})
    ]})]}),r&&M`],
  ['!r&&M,s.jsx("div",{className:"dh-section-heading"', 's.jsxs("div",{className:"dh-analysis-content",children:[!r&&M,s.jsx("div",{className:"dh-section-heading"'],
  ['},e.id)})})]})]}),s.jsx("footer",{className:"dh-bottom"', '},e.id)})})]})]})]}),s.jsx("footer",{className:"dh-bottom"'],
  [':S?x.length>0?s.jsxs("section",{className:"dh-recent"',':S?r||x.length>0?s.jsxs("section",{className:"dh-recent"'],
  ['s.jsx("div",{className:"dh-list",children:(y?x:x.slice(0,4))',
   'x.length===0?s.jsxs("div",{className:"dh-empty",children:[s.jsx("span",{className:"dh-symbol",children:s.jsx(he,{size:22,"aria-hidden":"true"})}),s.jsx("span",{children:a("아직 저장된 작업표가 없습니다.","No saved worksheets yet.")})]}):s.jsx("div",{className:"dh-list",children:(y?x:x.slice(0,4))'],
  ['):r?null:s.jsxs("div",{className:"dh-empty"','):s.jsxs("div",{className:"dh-empty"']
])
const landing = 'dist/assets/DesktopLanding-7xdl5JBY.css'
files.set(landing,fs.readFileSync(path.join(src,landing),'utf8')+fs.readFileSync(path.join(__dirname,'landing.css'),'utf8'))
const ui = 'dist/assets/index-UNKyWpV3.js'
edit(ui,[
  // Show only the active assistant. Keep the switch and its accessible label.
  ['qa?u.jsxs("button",{type:"button",className:"ep-ai-switch"', 'qa?u.jsx("button",{type:"button",className:"ep-ai-switch"'],
  ['children:[V==="manual"?z("NIMO AI와 함께 살펴보기","Explore with NIMO AI"):"NIMO AI · "+j2(V,m),u.jsx("span",{"aria-hidden":"true",children:"⌄"})]', 'children:j2(V,m)'],
  // Show the local sheet values. Keep the AI request, evidence export and redaction helpers intact.
  [',c=un&&s?hM({headers:o,rows:d}):void 0,l=n==="workflow-worker-cancelled"',',l=n==="workflow-worker-cancelled"'],
  ['const I=R.useMemo(()=>Qa(e.headers,t.transformations),[e.headers,t.transformations]),M=R.useMemo(()=>GS(c,m.activityColumn),[c,m.activityColumn]),T=R.useMemo(()=>un?hM(e,[c],m.caseColumns):void 0,[e,c,m.caseColumns]),j=m.caseColumns.map','const M=R.useMemo(()=>GS(c,m.activityColumn),[c,m.activityColumn]),j=m.caseColumns.map'],
  ['(c==null?void 0:c.get("c"+g,f[g]??""))??D2(f[g]??"",v).slice(0,256)','f[g]??""'],
  ['const ce=G[W]??"",Q=(T==null?void 0:T.get(me.id,ce))??(ce&&(I.has(me.id)||m.caseColumns.includes(me.id))?ia:D2(ce,me.name))','const Q=G[W]??""'],
  ['bge(An,t.headers,r,f.working,n,Ae)','An'],
  ['Ae!=null&&Ae.has(lt)?ge?(dt=Ve[Ue])==null?void 0:dt[ft]:Ae.get(lt,((Et=Ve[Ue])==null?void 0:Et[ft])??""):ae.has(lt)?ia:D2(((ie=Ve[Ue])==null?void 0:ie[ft])??"",Te[ft])','Ve[Ue]?.[ft]??""'],
  ['pt=ge?(Ae==null?void 0:Ae.get(Fe,Rt))??(ae.has(Fe)&&Rt?ia:D2(Rt,t.headers[Number(Fe.slice(1))])):Rt','pt=Rt'],
  ['hr=ge&&Vt!==Jt?ie??A("현재 작업표의 Case ID","Current worksheet Case ID"):ge&&(Ae!=null&&Ae.has(Fe))?[ie&&Jt,ir,A("같은 Case ID는 같은 번호로 표시합니다. 원본 값은 유지됩니다.","Matching case IDs share a display number. Source values are unchanged.")].filter(Boolean).join(" · "):ir','hr=ir'],
  // Leave the desktop import page dedicated to file uploads. Keep File > Paste CSV on demand.
  ['u.jsxs("details",{className:"setup-alternatives",open:un||void 0,','!un&&u.jsxs("details",{className:"setup-alternatives",'],
  ['function OZ(){const e=Ws(),t=_n()==="en",n=R.useRef(null);',
   'function OZ(){const e=Ws(),t=_n()==="en",n=R.useRef(null),pasteDialog=R.useRef(null);'],
  ['e.newUpload().catch(o=>e.setNotice(Do(o,t)))};return window.addEventListener("eduprocess:paste-csv"',
   'pasteDialog.current?.showModal()};return window.addEventListener("eduprocess:paste-csv"'],
  ['u.jsx(DZ,{}),u.jsx("input",{type:"file",ref:n,hidden:!0,accept:q1,',`
    u.jsx(DZ,{}),u.jsx("dialog",{ref:pasteDialog,className:"ep-personal-ai","aria-labelledby":"csv-title",
      onClose:event=>event.currentTarget.querySelector("form").reset(),
      children:u.jsxs("form",{method:"dialog",onSubmit:event=>{
        const value=event.currentTarget.elements.namedItem("csv").value
        if(!value.trim()){event.preventDefault();return}
        r(new File([value],"pasted.csv",{type:"text/csv"}))
      },children:[
        u.jsx("h2",{id:"csv-title",children:t?"Paste CSV":"CSV 붙여넣기"}),
        u.jsx("textarea",{name:"csv",required:true,"aria-labelledby":"csv-title",rows:6,
          style:{width:"100%",marginBlock:14,border:"1px solid #c3d8e5",borderRadius:8,padding:10}}),
        u.jsxs("div",{style:{display:"flex",justifyContent:"flex-end",gap:8},children:[
          u.jsx("button",{type:"button",onClick:()=>pasteDialog.current.close(),children:t?"Cancel":"취소"}),
          u.jsx("button",{type:"submit",children:t?"Import":"불러오기"})
        ]})
      ]})}),u.jsx("input",{type:"file",ref:n,hidden:!0,accept:q1,`],
  ['async function Ri(){var Ot,Nt,At;const{state:de,ui:$e}=tt.current;', `
  ${require('./suggestion.cjs').toString()}
  async function Ri(){var Ot,Nt,At;
    const ctx=tt.current
    const expanded=!we&&!ye&&!Oe&&previewSuggestion(ctx.state,ctx.ui,ctx.en,ctx.ui.draft)
    if(expanded){Ae.current++;Qt({...ctx.ui,draft:expanded})}
    const{state:de,ui:$e}=tt.current;`],
  ['onClick:()=>{Ae.current++,Qt({...tt.current.ui,draft:z("제안한 방식으로 진행해 주세요.","Please proceed with the proposed approach.")}),Ri()},children:z("진행","Proceed")', `title:z("변경 미리보기를 확인한 뒤 승인합니다.","Review the preview before approving."),
    onClick:()=>{
      const ctx=tt.current
      if(we||ye||Oe||ctx.ui.draft.trim()||ctx.ui.messages.at(-1)?.id!==de.id)return
      const request=previewSuggestion(ctx.state,ctx.ui,ctx.en)
      if(!request)return
      Ae.current++;Qt({...ctx.ui,draft:request});Ri()
    },children:z("제안 미리보기","Preview suggestion")`],
  ['children:z("수정","Revise")})]}),me&&W===me','children:z("수정 요청","Request changes")})]}),me&&W===me'],
  ['Gs.map(de=>{var an,pe,Ue,lt,ft,dt,Et,ie,ke,Fe,Ge,et,Rt,pt,Vt;', 'Gs.map(de=>{if(de.role!=="user"&&!de.scope&&["정리 노트를 저장했습니다. 전처리 실행과는 별개입니다.","The note was saved. No preprocessing was executed."].includes(de.text.trim()))return null;var an,pe,Ue,lt,ft,dt,Et,ie,ke,Fe,Ge,et,Rt,pt,Vt;'],
  ['z("요청 접수 · 처리 중에도 계속 대화할 수 있어요.","Request received · You can keep talking while it is processed.")','z("요청 접수","Request received")'],
  ['u.jsx("p",{className:"ep-ai-note",children:r("보내기를 누르면 요청과 관련 대화, 열 이름, 통계가 선택한 서비스로 바로 전송됩니다. 개인정보는 입력하지 마세요. 본인 계정의 사용량과 요금이 적용됩니다.","When you send a request, it goes directly to the selected service with relevant chat, field names and statistics. Leave out personal data. Your account’s usage and billing terms apply.")}),',''],
  ['d(A),f("")}catch{g.current===S','d(A),f("");return A}catch{g.current===S'],
  ['if(m)return;v(S);const E=S===','if(m)return;v(S);if(A==="install"){try{f("");const result=await window.eduInstallClient(S);const state=(await y())?.[S];if(!state)return;const name=zf(S)+" ";if(state.status==="ready"||state.status==="signed-out")f(name+r("설치 확인 완료","installation verified"));else if(state.status==="outdated"&&result==="done")f(name+r("설치됨 · 이 버전은 필요한 기능을 지원하지 않습니다.","installed · required features are unavailable."));else if(state.status==="unavailable")f(name+r("상태를 다시 확인해 주세요.","status unavailable. Please refresh."));else f(result==="no-brew"?r("Homebrew를 설치한 뒤 다시 시도하세요.","Install Homebrew and try again."):result==="no-winget"?r("Windows 앱 설치 관리자(WinGet)가 필요합니다.","Windows App Installer (WinGet) is required."):r("설치 또는 업데이트를 완료하지 못했습니다. 인터넷 연결을 확인하고 다시 시도하세요.","Installation or update failed. Check your connection and retry."))}catch{f(r("설치 결과를 확인하지 못했습니다.","Could not verify installation."))}finally{v(void 0)}return}const E=S==='],
  ['(A==null?void 0:A.status)==="signed-out"&&((I=', 'A?.version&&r("설치됨 · ","Installed · "),(A==null?void 0:A.status)==="signed-out"&&((I='],
  ['A?b[A.status]:c?', 'A?.status==="unavailable"&&A.version?r("로그인 확인 불가","Sign-in unknown"):A?b[A.status]:c?'],
  ['?"login":"install";return u.jsxs("div",{className:"ep-ai-row"', '?"login":A?.status==="unavailable"?"check":"install",label=m===S?(E==="login"?r("로그인 중…","Signing in…"):A.status==="outdated"?r("업데이트 중…","Updating…"):r("설치 중…","Installing…")):E==="login"?r("로그인","Sign in"):E==="check"?r("다시 확인","Retry"):A?.status==="outdated"?r("자동 업데이트","Update"):r("자동 설치","Install");return u.jsxs("div",{className:"ep-ai-row"'],
  ['(E==="login"?r("로그인","sign in"):r("설치 안내","setup guide")),onClick:()=>w(S,E),children:[E==="login"?r("로그인","Sign in"):A.status==="outdated"?r("업데이트 안내","Update"):r("설치 안내","Set up"),u.jsx(Nu,{size:14})]', 'label,onClick:()=>E==="check"?y():w(S,E),children:[label,E==="login"&&u.jsx(Nu,{size:14})]']
])
const originalUI=files.get(ui)
const offerStart=originalUI.indexOf('Nt=de.role==="assistant"&&de.id===((lt=Q.messages.at(-1))')
const offerEnd=originalUI.indexOf(',At=de.id===((ft=Q.messages.at(-1))',offerStart)
assert(offerStart>0 && offerEnd>offerStart && offerEnd-offerStart<500)
const bundle=originalUI.slice(0,offerStart)+
  'Nt=de===Q.messages.at(-1)&&!jt&&!!previewSuggestion(a,Q,tt.current.en)'+originalUI.slice(offerEnd)
const start = bundle.indexOf('function NSe({describe:e,tools:t,...n})')
const end = bundle.indexOf('const F7=',start)
assert(start > 0 && end > start && end-start < 4000)
files.set(ui,bundle.slice(0,start)+`
function NSe({describe,tools,...props}){
  const ref=R.useRef(null),id=R.useId(),[open,setOpen]=R.useState(false)
  const label=props.en?"Summary":"내용 요약"
  R.useLayoutEffect(()=>{if(open)ref.current.showModal()},[open])
  function action(callback,text){
    return callback&&u.jsx("button",{type:"button",onClick:()=>{ref.current.close();callback()},children:text})
  }
  return u.jsxs(u.Fragment,{children:[
    u.jsx("button",{type:"button",className:"wf-summary-trigger","aria-haspopup":"dialog",
      "aria-controls":id,"aria-expanded":open,onClick:()=>setOpen(true),children:label}),
    u.jsxs("dialog",{id,ref,className:"wf-summary-dialog","aria-label":label,
      onClose:()=>setOpen(false),onClick:event=>{if(event.target===ref.current)ref.current.close()},
      children:[open&&u.jsx(TSe,{...props}),
        u.jsxs("footer",{children:[
          action(describe,props.en?"Describe this file":"파일 맥락 설명하기"),
          action(tools,props.en?"Data tools":"데이터 정리 도구"),
          u.jsx("button",{type:"button",onClick:()=>ref.current.close(),children:props.en?"Close":"닫기"})
        ]})
      ]})
  ]})
}
`+bundle.slice(end))
edit('dist/assets/index-D9swQtRk.css',[
  ['button.ep-settings-button{display:inline-grid;place-items:center;flex:none;width:39px;height:39px;min-height:34px;padding:0;border-radius:10px;color:#35586d;background:#fff;border:1px solid #d5e1e9;cursor:pointer}',
   'button.ep-settings-button{display:inline-grid;place-items:center;flex:none;width:39px;height:39px;min-height:34px;padding:0;border-radius:0;color:#35586d;background:transparent;border:0;box-shadow:none;cursor:pointer}'],
  ['.coral-toolbar-actions button.ep-settings-button{width:34px;height:34px;border-radius:7px}', '.coral-toolbar-actions button.ep-settings-button{width:34px;height:34px}'],
  ['.coral-toolbar-actions button.ep-settings-button:hover{background:#edf7fa;color:#00676a}', '.coral-toolbar-actions button.ep-settings-button:hover{background:transparent;color:#00676a}'],
  ['--analysis-rail-width:244px','--analysis-rail-width:184px'],
  ['--analysis-rail-width:210px','--analysis-rail-width:176px'],
  ['.coral-workspace{padding-left:244px}', '.coral-workspace{padding-left:var(--analysis-rail-width,184px)}'],
  ['.coral-workspace{padding-left:210px}', '.coral-workspace{padding-left:var(--analysis-rail-width,176px)}'],
  ['width:244px;padding:32px 18px 20px','width:var(--analysis-rail-width,184px);padding:32px 10px 20px'],
  ['.coral-sidebar{width:210px;padding-inline:12px}', '.coral-sidebar{width:var(--analysis-rail-width,176px);padding-inline:9px}']
])
const stylesheet = 'dist/assets/index-D9swQtRk.css'
files.set(stylesheet,files.get(stylesheet)+`
#root button.ep-settings-button:focus-visible{outline:2px solid #257eac;outline-offset:2px}
/* Center the upload status within the space below the header and breadcrumb. */
#root .coral-setup:has(.setup-drop>.file-read-progress){
  display:flex;flex-direction:column;min-height:100dvh;padding-bottom:0;
  & .setup-content{display:flex;flex:1;align-items:center;padding-block:16px}
  & .setup-import{width:100%;margin-block:0}
  & .setup-drop{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:24px;min-height:clamp(210px,36vh,300px);padding:24px}
  & .setup-drop label{padding:0;cursor:progress}
  & .file-read-progress{margin:0}
  & .file-read-progress-label{justify-content:center;align-items:center;text-align:center}
}
.wf .wf-coach-heading>.wf-summary-trigger{white-space:nowrap;font-size:13px;font-weight:600;color:#245575;background:#edf6fd;border:1px solid #bbd3e4;padding:6px 11px;border-radius:8px}
.wf .wf-coach-heading>.wf-summary-trigger:hover{background:#dfeffc}
.wf .wf-sheet-review .research-counts{display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0 10px}
.wf .wf-sheet-review .wf-actions button:first-child:not(:only-child){color:white;background:#245575;border-color:#245575}
.wf .wf-sheet-review .wf-actions button:first-child:not(:only-child):hover{background:#163e5d}
dialog.wf-summary-dialog{margin:auto;inset:0;width:min(520px,92vw);max-height:88dvh;padding:0;border:0;border-radius:16px;box-shadow:0 18px 64px #173a5130;background:white;color:#183e53}
.wf-summary-dialog::backdrop{background:#132f464d}
.wf-summary-dialog .wf-shared-note{position:static;width:100%;max-height:66dvh;box-sizing:border-box;padding:22px;border:0;box-shadow:none}
.wf-summary-dialog footer{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:12px 18px;border-top:1px solid #dce6ec}
.wf-summary-dialog footer button:last-child{margin-inline-start:auto;background:#244f70;color:white;padding-inline:16px}
@media(min-width:761px){
  .coral-sidebar .coral-sidebar-brand{padding-inline:6px}
  .coral-sidebar .coral-brand{gap:7px;font-size:18px}
  .coral-sidebar .coral-brand .coral-reef{width:26px}
  #root .coral-sidebar .coral-brand small{font-size:10px;letter-spacing:1.4px}
  .coral-sidebar nav a{gap:8px;padding-inline:9px}
  .coral-sidebar .coral-flow-select{padding-inline:9px}
  .coral-sidebar .coral-flow-select select{min-width:0;width:100%}
}
`)
require('./analysis-upload.cjs')(edit,ui)
require('./sidebar.cjs')(edit,ui)
files.set(stylesheet,files.get(stylesheet)+fs.readFileSync(path.join(__dirname,'sidebar.css'),'utf8'))
require('./patch-local.cjs')(files,ui,stylesheet,dst)
if(pkg.target==='win32-x64')require('./patch-codex-login.cjs')(edit,files,ui)
require('./patch-activities.cjs')(files,ui)
require('./patch-sheet-chat.cjs')(files,ui)
require('./patch-download.cjs')(edit,ui,stylesheet)
require('./patch-news.cjs')(edit,ui,files,stylesheet)
if(store){
  require('./patch-store-updates.cjs')(edit,files,src)
  for(const file of ['update-public.pem','updateInstall.cjs','updateRelease.cjs']){
    fs.rmSync(path.join(dst,file),{force:true})
  }
}else{
  require('./patch-updates.cjs')(edit,pkg.target,release)
  files.set('release-news.cjs',fs.readFileSync(path.join(__dirname,'release-news.cjs'),'utf8'))
  files.set('update-cache.cjs',fs.readFileSync(path.join(__dirname,'update-cache.cjs'),'utf8'))
}
for(const [name,code] of files) fs.writeFileSync(path.join(dst,name),code)
fs.copyFileSync(path.join(__dirname,'client.cjs'),path.join(dst,'client.cjs'))
