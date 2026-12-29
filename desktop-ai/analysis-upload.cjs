'use strict'

// Reuse the landing page's picker, format checks, drag handlers and busy state.
module.exports = function analysisUpload(edit, ui) {
  edit('dist/assets/DesktopLanding-fYfNPRj7.js', [
    ['await d.newUpload(e)', 'await d.newUpload(e,!r)'],
    ['s.jsxs("div",{className:"dh-analysis-content",children:[!r&&M,',
     `s.jsxs("div",{className:"dh-analysis-content",children:[
       s.jsxs("button",{type:"button",className:"dh-analysis-upload",disabled:l,
         "data-dragging":u,"data-invalid":u&&k,
         onDragOver:e=>{e.preventDefault(),f(!0),Z(ve(e.dataTransfer))},
         onDragLeave:e=>{e.currentTarget.contains(e.relatedTarget)||f(!1)},
         onDrop:se,onClick:()=>b.current?.click(),
         children:[s.jsx(ye,{size:24,"aria-hidden":"true"}),
           s.jsx("strong",{children:I?a("여는 중…","Opening…"):u&&k?B(h):a("분석할 파일을 여기에 끌어 놓으세요","Drop a file here to analyze")}),
           s.jsx("span",{className:"dh-outline",children:a("파일 선택","Choose file")})]}),
       !r&&(C||!S||x.length>0)&&M,`]
  ])
  // Keep the intent on the actual selected file, including when resuming a saved copy.
  // Consume it once, after the working table is ready. Do not persist it in the draft.
  edit(ui, [
    ['function OZ(){', 'const directReviewFiles=new WeakSet;function OZ(){'],
    ['e.newUpload(s).catch(i=>e.setNotice', 'e.newUpload(s,!!document.querySelector(".desktop-home [role=tabpanel]:not([hidden]) .dh-analysis-upload")).catch(i=>e.setNotice'],
    ['async function se(te){if(te&&te.size>ol)', `async function se(te,directReview=false){
      function openUpload(draft,head,file,saved){
        if(file&&directReview)directReviewFiles.add(file);
        z(draft,head,file,saved)
      }
      if(te&&te.size>ol)`],
    ['z({...ye.draft,stage:"mapping"},null,ye.sourceFile,ye)', 'openUpload({...ye.draft,stage:"mapping"},null,ye.sourceFile,ye)'],
    ['z(_e,null,te??null)', 'openUpload(_e,null,te??null)'],
    ['||!e&&new URLSearchParams(location.search).get("review")!=="columns"||(Ht.current=!0,ue(He))},[e,c,He,Ne,re,_e,b])',
     '||!e&&!directReviewFiles.has(g?.sourceFile)&&new URLSearchParams(location.search).get("review")!=="columns"||(directReviewFiles.delete(g?.sourceFile),Ht.current=!0,ue(He))},[e,c,He,Ne,re,_e,b,g?.sourceFile])']
  ])
}
