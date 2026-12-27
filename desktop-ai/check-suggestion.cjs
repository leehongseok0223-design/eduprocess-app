'use strict'
// Exercise the actual bundled worksheet parser and the independent scope check.
// Load the build in memory without writing test exports to the distributed app.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {compileFunction}=require('node:vm')
const {createRequire}=require('node:module')
const {EventEmitter}=require('node:events')
const {randomUUID}=require('node:crypto')
const {missingEvidence}=require('./missing.cjs')
const preview=require('./suggestion.cjs')
const host=path.resolve(process.argv[2],'host.cjs')
const source=fs.readFileSync(host,'utf8')
const inspect=compileFunction(source+'\nreturn {plan:d1,validate:fx,workflow:w1,dialogue:u1,answer:ri}',
  ['exports','require','module','__filename','__dirname'],{filename:host})
const mod={exports:{}}
const {plan,validate,workflow,dialogue,answer}=inspect(mod.exports,createRequire(host),mod,host,path.dirname(host))
const ctx={datasetId:'test',agent:true,language:'ko',selection:{rowIds:[],columnIds:[],eventIds:[]},
  version:1,columns:[{id:'c0',name:'학번'},{id:'c1',name:'URL'},{id:'c2',name:'시각'}],protectedColumnIds:['c0']}
const messages=[{role:'assistant',version:1,status:'completed',
  text:'URL 열의 모든 주소를 한국어 활동명으로 변환하고, 기존 URL은 유지하면서 ‘활동명’ 열을 새로 추가하는 방식으로 미리보기를 만들까요?'}]
for(const reply of [undefined,'ㅇㅇ','네']){
  const message=preview(ctx,{messages},false,reply)
  const result=plan({...ctx,message})
  assert.equal(result?.route,'tools')
  assert.equal(result.tools.length,1)
  assert.deepEqual(result.tools[0].steps,[{tool:'label_url_paths',columnId:'c1',name:'활동명',language:'ko',coverage:'all',target:'new'}])
  assert.equal(validate(message,ctx,result.tools),undefined)
}
console.log('Verified URL suggestion against the bundled planner and scope validator')

// Exercise the real workflow handler without connecting to any personal account.
// A fresh token makes a local shortcut or cached response fail this check.
async function checkConversation(message,previous){
  const history=[{role:'user',text:previous},{role:'assistant',text:'그 맥락을 고려할게요.'}]
  const columns=[{id:'c0',name:'점수',type:'number',missing:1,unique:1}]
  const selection={columnIds:[],rowIds:[]}
  const stats=missingEvidence({columns,rows:[[''],[0]]},selection,message)
  const body={version:1,step:1,language:'ko',agent:true,conversation:true,independentSummary:true,deferSummary:true,
    history,message,columns,selection,context:[],issues:[],rules:[],selectedValues:[],
    summary:{rows:2,cases:0,activities:0,events:0},worksheetProfile:{totalColumns:1,formatSampleRows:2},
    toolResults:[{kind:'missing-counts',text:JSON.stringify(stats),status:'success'}]}
  const requests=[],token=randomUUID()
  const handler=workflow({trace:()=>{},authorize:async()=>{},configured:()=>true,compactLocalDialogue:true,localModel:'test',
    generate:async input=>{
      requests.push(JSON.parse(input.contents))
      return {model:'test',text:JSON.stringify({route:'reply',message:token})}
    }})
  const res=Object.assign(new EventEmitter(),{
    setHeader(){},status(code){this.code=code;return this},json(value){this.value=value}
  })
  await handler({get:()=>undefined,body},res)
  assert.equal(res.code,undefined,JSON.stringify(res.value))
  assert.equal(requests.length,1)
  assert.equal(requests[0].message,message)
  assert.deepEqual(requests[0].history,history)
  assert.deepEqual(JSON.parse(requests[0].missingCounts),stats)
  assert.equal(res.value.message,token)
  assert.ok(!res.value.action)
  // Check both provider formats, including the full workflow fallback.
  assert.throws(()=>dialogue(JSON.stringify({route:'workflow',message:''}),{},body),/invalid-dialogue-contract/)
  assert.throws(()=>answer(JSON.stringify({message:token,proposals:[],action:{kind:'agent',tools:[]}}),body))
}
async function checkQuestions(){
  for(const [text,previous] of [['결측치','미응시 점수를 보고 있어요'],['결측치','설문 무응답을 살펴보자'],
    ['결측치는 뭐야','용어를 공부하고 있어요'],['여기서결측치는 뭥','현재 파일을 확인해 줘']]){
    await checkConversation(text,previous)
  }
  console.log('Verified model replies, recent history and read-only worksheet counts')
}
checkQuestions().catch(err=>{console.error(err);process.exitCode=1})
