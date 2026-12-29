'use strict'
const assert=require('node:assert/strict')

module.exports=function patchSheetChat(files,ui){
  let source=files.get(ui)
  function edit(before,after){
    assert.equal(source.split(before).length,2,before)
    source=source.replace(before,()=>after)
  }
  const formula='if(hS(ie))return me?'
  edit(formula,`
    if(U?.inline)return pt(f("미리보기를 적용하거나 닫은 뒤 다시 요청해 주세요.","Apply or close the preview first."))
    if(!be.current&&!et.mappingDraft&&worksheetQuestion(ie,et.messages))return!1
    ${formula}`)
  edit('(Rt(),H({view:He,formulaText:ie,autoRequest:Z===!0}),!0)', 'Z===!0?(Rt(),H({view:He,inline:true,formulaText:ie,autoRequest:true}),!0):pt(f("AI 설정에서 연결과 사용 동의를 확인한 뒤 계산을 다시 요청해 주세요.","Check the AI connection and consent settings, then retry the calculation."))')
  edit('H({view:He,program:fn})','H({view:He,inline:true,program:fn})')
  edit('return Rt(),H({view:He,issue:Nn}),!0','return pt(Nn==="preprocessing-columns-required"?f("어느 열을 처리할까요? 열 이름과 원하는 작업을 함께 알려 주세요.","Which column should I use? Include the column name and the change you want."):tb(Nn,h))')

  // Reuse the verified worker preview and confirmation path. Manual tools still mount outside chat.
  const start=source.indexOf('U&&u.jsx(Gge,{table:i,state:m,en:h,start:U,')
  const end=source.indexOf(',u.jsx("div",{className:"wf-layout wf-conversation-layout"',start)
  assert(start>0&&end>start&&end-start<2000)
  const component=source.slice(start,end)
  edit(component,'!U?.inline&&'+component)
  const actions='conversationActions:u.jsxs(u.Fragment,{children:[((Po='
  edit(actions,actions.replace('((Po=','U?.inline&&'+component+',((Po='))
  const dialog='return xg.createPortal(u.jsxs("dialog",{ref:v,className:"research-workbench"'
  edit(dialog,`
    const inlineRef=R.useRef(null)
    R.useEffect(()=>{if(n.inline)inlineRef.current?.scrollIntoView({block:"nearest"})},[V,ne])
    if(n.inline)return u.jsxs("section",{ref:inlineRef,className:"wf-sheet-review",style:{minWidth:0,maxWidth:"100%",overflowWrap:"anywhere"},children:[
      se&&u.jsx("p",{role:"status",children:T||l("작업표를 확인하고 있어요.","Checking the worksheet…")}),
      ne&&u.jsx("p",{role:"alert",children:ne}),
      V&&u.jsx("div",{style:{overflow:"auto",maxHeight:"45vh"},children:u.jsx(Oge,{en:r,review:V.report,program:V.request.plan})}),
      u.jsxs("div",{className:"wf-actions",children:[
        V&&!ne&&!V.report.unchanged&&V.request.plan.destination==="working"&&u.jsx("button",{type:"button",disabled:se,onClick:Bt,children:l("작업표에 적용","Apply to worksheet")}),
        u.jsx("button",{type:"button",onClick:()=>{Ht();i()},children:l("닫기","Close")})
      ]})
    ]})
    ${dialog}`)
  files.set(ui,source)
}
