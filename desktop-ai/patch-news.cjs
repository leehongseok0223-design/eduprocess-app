'use strict'
const fs=require('node:fs')
const path=require('node:path')
module.exports=function patchNews(edit,ui,files,css){
  edit(ui,[
    ['function DZ(){',require('./release-panel.cjs').toString()+';function DZ(){'],
    ['s=_n()==="en";return R.useEffect(()=>{var o;const i=()=>{document.querySelector("dialog[open]")||t(!0)}',
     's=_n()==="en",native=sL(),panel=useReleasePanel(R,R.createElement,native,s);return R.useEffect(()=>{var o;const i=()=>{document.querySelector("dialog[open]")||t(!0)}'],
    ['u.jsx(RZ,{en:s,open:e||!!n,show:()=>t(!0)}),e&&u.jsx(FZ,{close:()=>t(!1)})',
     'panel.popup,!window.eduUpdates?.store&&native?.phase==="ready"&&u.jsx(RZ,{en:s,open:e||!!n||!!panel.popup,show:()=>t(!0)}),e&&u.jsx(FZ,{close:()=>t(!1),news:panel.setting})'],
    ['function FZ({close:e})','function FZ({close:e,news})'],
    ['u.jsx(NZ,{en:i}),u.jsx("div",{className:"ep-license-link"', 'news,u.jsx("div",{className:"ep-license-link"']
  ])
  // One set of controls for settings and the dialog, including the location error.
  const source=files.get(ui)
  const start=source.indexOf('function NZ({en:e})')
  const end=source.indexOf('function RZ({open:e,en:t,show:n})',start)
  if(start<0||end<start||end-start>3000)throw Error('Unexpected update settings')
  edit(ui,[[source.slice(start,end),'']])
  files.set(css,files.get(css)+'\n'+fs.readFileSync(path.join(__dirname,'release-panel.css'),'utf8'))
}
