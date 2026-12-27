'use strict'
const {WorksheetDownload,worksheetWorkbook}=require('./worksheet-download.cjs')

module.exports=function patchDownload(edit,ui,stylesheet){
  // A grid inside a fieldset can lose its layout when the row editor closes.
  // Measure its stable parent instead so the sheet and toolbar stay visible.
  edit(stylesheet,[
    ['.wf-spreadsheet{container:worksheet / inline-size}',
      '.wf-plan-editor:has(>.wf-spreadsheet){container:worksheet / inline-size}']
  ])
  // Use the same checked SheetJS writer in the worker and the app's local fallback.
  const command=writer=>`"worksheet-xlsx":(sheet,_,[en])=>(${worksheetWorkbook.toString()})(sheet,en,${writer}),`
  edit('dist/assets/preprocessingWorkflow.worker-v1.js',[
    ['"research-csv":eI,', '"research-csv":eI,'+command('oI')]
  ])
  edit(ui,[
    ['"research-csv":G0e,','"research-csv":G0e,'+command('K0e')],
    ['function gSe(e){',WorksheetDownload.toString()+'\nfunction gSe(e){'],
    ['children:l("첫 열 고정","Freeze")})]}),g&&','children:l("첫 열 고정","Freeze")})]}),e.download,g&&'],
    ['function bSe({conversational:e=!1,','function bSe({downloadReady,downloadDataset,conversational:e=!1,'],
    ['!f&&!M&&u.jsx(gSe,{en:S,version:o,',`!f&&!M&&u.jsx(gSe,{en:S,version:o,
      download:dn&&u.jsx(WorksheetDownload,{en:S,headers:r.headers,rows:kn,issue:De,
        disabled:!downloadReady||!!Bt.draft||Bt.display!==kn},downloadDataset),`],
    ['u.jsx(bSe,{version:m.version,',`u.jsx(bSe,{version:m.version,
      downloadDataset:m.datasetId,downloadReady:!!(He||$t)&&!tn&&!b&&!_e&&!Re&&!re&&!U?.inline,`],
    ['분석을 마친 뒤 결과 화면에서 ‘결과 다운로드’를 누르면 정리된 엑셀과 이벤트 로그 CSV를 저장할 수 있어요.',
      '시트 위의 ‘다운로드’를 누르면 현재 시트 전체를 Excel로 저장할 수 있어요. 이벤트 로그 CSV는 분석 후 ‘결과 다운로드’에서 저장하세요.'],
    ['After analysis, choose Download results to save a cleaned workbook and event log CSV.',
      'Choose Download above the worksheet to save the current sheet as Excel. For an event log CSV, use Download results after analysis.'],
    ['분석을 마치면 결과 다운로드에서 작업표와 작업 기록을 저장할 수 있어요.',
      '시트 위의 ‘다운로드’에서 현재 시트를 Excel로 저장하세요. 작업 기록은 분석 후 ‘결과 다운로드’에서 저장할 수 있어요.'],
    ['Save the worksheet and its history from Download results after analysis.',
      'Choose Download above the worksheet for Excel. Save its history from Download results after analysis.']
  ])
}
