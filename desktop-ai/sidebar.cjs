'use strict'

module.exports=function patchSidebar(edit,ui){
  edit(ui,[
    ['function E_e(e){const t=lr(),n=_n()==="en",',`function E_e(e){
      const [compact,setCompact]=R.useState(()=>{
        try{return localStorage.getItem("edu.analysis.compact")==="1"}catch{return false}
      })
      function toggleRail(){
        setCompact(!compact)
        try{localStorage.setItem("edu.analysis.compact",compact?"0":"1")}catch{}
      }
      const t=lr(),n=_n()==="en",
        railLabel=compact?(n?"Expand menu":"메뉴 펼치기"):(n?"Collapse menu":"메뉴 접기"),`],
    ['"aria-label":t("분석 탐색"),children:', '"aria-label":t("분석 탐색"),"data-compact":compact,children:'],
    ['u.jsxs("button",{className:"coral-side-home",onClick:e.onNavigateToLanding,children:[u.jsx(KX,{size:16}),t("시작 화면")]}',
     `u.jsxs("button",{type:"button",className:"ep-rail-toggle",onClick:toggleRail,
       title:railLabel,"aria-label":railLabel,"aria-expanded":!compact,
       children:[u.jsx(eS,{size:18,"aria-hidden":true}),u.jsx("span",{children:railLabel})]}),
     u.jsxs("button",{className:"coral-side-home",onClick:e.onNavigateToLanding,
       title:t("시작 화면"),"aria-label":t("시작 화면"),children:[u.jsx(KX,{size:16}),u.jsx("span",{children:t("시작 화면")})]}`],
    ['className:g?"flow-link":void 0,href:oI(', 'className:g?"flow-link":void 0,title:t(m.label),"aria-label":t(m.label),href:oI('],
    ['u.jsx("div",{className:"coral-flow-select",children:u.jsxs("select",{"aria-label":t("학습 흐름 보기"),',
     `u.jsxs("div",{className:"coral-flow-select",children:[u.jsx(eS,{size:16,"aria-hidden":true}),u.jsxs("select",{title:t("학습 흐름 보기"),"aria-label":t("학습 흐름 보기"),`],
    ['children:t(w.label)},w.id)),_Ie]})})]},m.id)', 'children:t(w.label)},w.id)),_Ie]})]})]},m.id)']
  ])
}
