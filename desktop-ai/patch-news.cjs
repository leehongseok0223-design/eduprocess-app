'use strict'
const fs=require('node:fs')
const path=require('node:path')
module.exports=function patchNews(edit,ui,files,css,dst){
  edit('main.cjs',[
    ["ipcMain.handle('eduprocess:results',",`require('./release-news.cjs').register({ipcMain,trusted,shell,pkg:require('./package.json')})
  ipcMain.handle('eduprocess:results',`]
  ])
  edit('preload.cjs',[
    ["const request = action",`contextBridge.exposeInMainWorld('eduNews',{
    info:()=>ipcRenderer.invoke('eduprocess:release-news','info'),
    check:()=>ipcRenderer.invoke('eduprocess:release-news','check'),
    open:()=>ipcRenderer.invoke('eduprocess:release-news','open')
  })
  const request = action`]
  ])
  edit(ui,[
    ['function jZ(){',require('./release-panel.cjs').toString()+';function jZ(){'],
    ['s=_n()==="en";return R.useEffect(()=>{var o;const i=()=>{document.querySelector("dialog[open]")||t(!0)}',
     's=_n()==="en",native=rL(),panel=useReleasePanel(R,R.createElement,native,s,()=>t(!0));return R.useEffect(()=>{var o;const i=()=>{document.querySelector("dialog[open]")||t(!0)}'],
    ['u.jsx(MZ,{en:s,open:e||!!n,show:()=>t(!0)}),e&&u.jsx(TZ,{close:()=>t(!1)})',
     'panel.popup,native?.phase==="ready"&&u.jsx(MZ,{en:s,open:e||!!n,show:()=>t(!0)}),e&&u.jsx(TZ,{close:()=>t(!1),news:panel.setting})'],
    ['function TZ({close:e})','function TZ({close:e,news})'],
    ['u.jsx(_Z,{en:i}),u.jsx("div",{className:"ep-license-link"', 'news,u.jsx(_Z,{en:i}),u.jsx("div",{className:"ep-license-link"'],
    ['if(!n||!t)return null;const i=(w,y)=>e?y:w,{phase:a,version:o', 'if(!n||!t||!["available","downloading","ready","failed","manual","invalid"].includes(n.phase))return null;const i=(w,y)=>e?y:w,{phase:a,version:o']
  ])
  // The new panel owns the version and preference; keep the signed install controls.
  const source=files.get(ui)
  const start=source.indexOf('u.jsxs("strong",{children:[u.jsx(BO,{size:17}),"Eduprocess ",o,d&&" → "+d]})')
  const end=source.indexOf(',(f||r)&&u.jsx("p",{role:"status"',start)
  if(start<0||end<start||end-start>700)throw Error('Unexpected update settings')
  edit(ui,[[source.slice(start,end),
    'u.jsx("strong",{children:d?"v"+d:i("설치","Installation")}),u.jsx("button",{type:"button",onClick:()=>g(v),children:m})]})']])
  files.set(css,files.get(css)+'\n'+fs.readFileSync(path.join(__dirname,'release-panel.css'),'utf8'))
  fs.copyFileSync(path.join(__dirname,'release-news.cjs'),path.join(dst,'release-news.cjs'))
}
