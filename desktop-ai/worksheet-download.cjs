'use strict'

// These functions run inside the rebuilt renderer and workflow worker bundles.
// The input is the committed sheet with its activity labels, before view filters.
async function worksheetWorkbook({headers,rows},en,writeVerified){
  if(!headers.length)throw Error('preparation-no-fields')
  const sheet={name:en?'Worksheet':'현재 시트',headers,rows}
  const {workbook}=await writeVerified([sheet])
  return workbook
}

function WorksheetDownload({en,headers,rows,disabled,issue}){
  const active=R.useRef(null)
  const [busy,setBusy]=R.useState(false)
  // The optimistic working table and the verified view have distinct row arrays
  // for the same version. A view refresh must not cancel a download in progress.
  R.useEffect(()=>()=>{
    active.current?.abort()
    active.current=null
  },[])

  async function download(){
    if(disabled||active.current)return
    const controller=new AbortController()
    active.current=controller
    setBusy(true)
    issue('')
    try{
      const data=await js({headers,rows},null,'worksheet-xlsx',[en],controller.signal)
      if(controller.signal.aborted)return
      rb('EduProcess-worksheet.xlsx',data,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    }catch(error){
      if(!controller.signal.aborted)issue(YF(error.message,en))
    }finally{
      if(active.current===controller){
        active.current=null
        setBusy(false)
      }
    }
  }

  const label=busy?(en?'Preparing…':'준비 중…'):(en?'Download':'다운로드')
  const title=disabled
    ?(en?'Finish the current edit before downloading.':'시트 편집이 끝나면 다운로드할 수 있어요.')
    :(en?'Download all applied rows and columns as Excel, including unmasked values.':
      '현재 시트 전체를 Excel로 저장합니다. 개인정보도 시트에 있는 그대로 포함됩니다.')
  return u.jsxs('button',{type:'button','data-testid':'worksheet-download',title,
    'aria-label':busy?label:(en?'Download current worksheet as Excel':'현재 시트 Excel 다운로드'),
    'aria-busy':busy,disabled:disabled||busy,onClick:download,children:[
      u.jsx(z1,{size:16,'aria-hidden':true}),u.jsx('span',{children:label})
    ]})
}

module.exports={WorksheetDownload,worksheetWorkbook}
