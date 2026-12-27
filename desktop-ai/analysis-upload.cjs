'use strict'

// Reuse the landing page's picker, format checks, drag handlers and busy state.
module.exports = function analysisUpload(edit, ui) {
  edit('dist/assets/DesktopLanding-CYAwYT2V.js', [
    ['await d.newUpload(e)', 'await d.newUpload(e,!r)'],
    ['s.jsxs("div",{className:"dh-analysis-content",children:[!r&&T,',
     `s.jsxs("div",{className:"dh-analysis-content",children:[
       s.jsxs("button",{type:"button",className:"dh-analysis-upload",disabled:c,
         "data-dragging":u,"data-invalid":u&&g,
         onDragOver:e=>{e.preventDefault(),j(!0),Q(ke(e.dataTransfer))},
         onDragLeave:e=>{e.currentTarget.contains(e.relatedTarget)||j(!1)},
         onDrop:Z,onClick:()=>k.current?.click(),
         children:[s.jsx(ge,{size:24,"aria-hidden":"true"}),
           s.jsx("strong",{children:D?a("여는 중…","Opening…"):u&&g?F(h):a("분석할 파일을 여기에 끌어 놓으세요","Drop a file here to analyze")}),
           s.jsx("span",{className:"dh-outline",children:a("파일 선택","Choose file")})]}),
       !r&&(K||!w||x.length>0)&&T,`]
  ])
  // Keep the intent on the actual selected file, including when resuming a saved copy.
  // Consume it once, after the working table is ready. Do not persist it in the draft.
  edit(ui, [
    ['function NZ(){', 'const directReviewFiles=new WeakSet;function NZ(){'],
    ['e.newUpload(s).catch(i=>e.setNotice', 'e.newUpload(s,!!document.querySelector(".desktop-home [role=tabpanel]:not([hidden]) .dh-analysis-upload")).catch(i=>e.setNotice'],
    ['async function se(te){if(te&&te.size>ol)', `async function se(te,directReview=false){
      function openUpload(draft,head,file,saved){
        if(file&&directReview)directReviewFiles.add(file);
        P(draft,head,file,saved)
      }
      if(te&&te.size>ol)`],
    ['P({...ye.draft,stage:"mapping"},null,ye.sourceFile,ye)', 'openUpload({...ye.draft,stage:"mapping"},null,ye.sourceFile,ye)'],
    ['P(_e,null,te??null)', 'openUpload(_e,null,te??null)'],
    ['||!e&&new URLSearchParams(location.search).get("review")!=="columns"||(Ht.current=!0,ue(He))},[e,c,He,Re,re,_e,b])',
     '||!e&&!directReviewFiles.has(g?.sourceFile)&&new URLSearchParams(location.search).get("review")!=="columns"||(directReviewFiles.delete(g?.sourceFile),Ht.current=!0,ue(He))},[e,c,He,Re,re,_e,b,g?.sourceFile])']
  ])
}
