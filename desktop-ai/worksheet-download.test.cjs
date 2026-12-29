'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {worksheetWorkbook,WorksheetDownload}=require('./worksheet-download.cjs')

test('export gives the verifier a single working sheet, including text and empty cells',async()=>{
  const headers=['학번','활동','점수'],rows=[['0007','참여, 토론',''],['0021','=1+1','0.75']]
  const expected=new Uint8Array([1,2,3])
  const output=await worksheetWorkbook({headers,rows,sourceRows:[2,9]},false,async sheets=>{
    assert.deepEqual(sheets,[{name:'현재 시트',headers,rows}])
    return {workbook:expected}
  })
  assert.equal(output,expected)
  await assert.rejects(worksheetWorkbook({headers:[],rows:[]},true),/preparation-no-fields/)
})

// Run the serialized component against the same interfaces it receives in the app.
function renderer(){
  let cleanup,resolve,reject
  const ref={current:null},calls=[],downloads=[],issues=[]
  const R={useRef:()=>ref,useState:()=>[false,()=>{}],useEffect:(run,deps)=>{
    assert.deepEqual(Array.from(deps),[])
    cleanup=run()
  }}
  const element=(type,props)=>props
  const component=vm.runInNewContext('('+WorksheetDownload.toString()+')',{
    R,AbortController,u:{jsx:element,jsxs:element},z1:'download',
    js(...args){calls.push(args);return new Promise((ok,fail)=>{resolve=ok;reject=fail})},
    rb(...args){downloads.push(args)},YF:message=>message
  })
  const render=disabled=>component({en:true,headers:['ID'],rows:[['0001']],disabled,issue:m=>issues.push(m)})
  return {render,calls,downloads,issues,close:()=>cleanup(),done:()=>resolve(new ArrayBuffer(2)),fail:()=>reject(Error('preparation-verification'))}
}

test('download uses a single snapshot, without a source table or conversation',async()=>{
  const ui=renderer()
  await ui.render(true).onClick()
  assert.equal(ui.calls.length,0)
  const start=ui.render(false).onClick()
  await ui.render(false).onClick()
  assert.equal(ui.calls.length,1)
  assert.deepEqual(JSON.parse(JSON.stringify(ui.calls[0].slice(0,4))),
    [{headers:['ID'],rows:[['0001']]},null,'worksheet-xlsx',[true]])
  ui.done()
  await start
  assert.equal(ui.downloads.length,1)
  assert.equal(ui.downloads[0][0],'EduProcess-worksheet.xlsx')
  assert.match(ui.downloads[0][2],/spreadsheetml.sheet$/)
})

test('unmounted sheet and failed verification never produce files',async()=>{
  const first=renderer()
  const running=first.render(false).onClick()
  first.close()
  assert.ok(first.calls[0][4].aborted)
  first.done()
  await running
  assert.equal(first.downloads.length,0)
  const second=renderer()
  const failed=second.render(false).onClick()
  second.fail()
  await failed
  assert.equal(second.issues.at(-1),'preparation-verification')
  assert.equal(second.downloads.length,0)
})
