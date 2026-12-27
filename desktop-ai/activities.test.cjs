const test=require('node:test')
const assert=require('node:assert/strict')
const counts=require('./activities.cjs')
const suggest=require('./suggestion.cjs')
const columns=[{id:'c0',name:'ACTIVITY'}]
const input={message:'통합가능한 활동은 뭐가 보여',version:11,columns,selection:{columnIds:[]}}
const sheet={columns,rows:Array.from({length:42304},(_,i)=>['활동 '+(i%43)])}
function summary(args={},data=sheet){
  return counts({...input,...args},data,{},label=>label).map(p=>JSON.parse(p.text))
}
test('counts all active rows with no cell selection and with header only',()=>{
  for(const result of [summary(),summary({message:'이거야',selection:{columnIds:['c0']},history:[{text:'ACTIVITY 통합 후보를 확인할 수 없습니다.'}]})]){
    assert.equal(result[0].complete,true)
    assert.equal(result[0].labels.length,43)
    assert.equal(result[0].labels.reduce((sum,[,n])=>sum+n,0),42304)
  }
})
test('skip protected data and mark incomplete aggregates',()=>{
  assert.deepEqual(summary({protectedColumnIds:['c0']}),[])
  assert.deepEqual(summary({message:'시간 형식은?'}),[])
  const [part]=summary({},{columns,rows:[['공지 조회'],['https://example.com'],['a@example.com'],['']]})
  assert.equal(part.complete,false)
  assert.deepEqual(part.labels,[['공지 조회',1]])
  assert.equal(part.omitted,2)
  assert.equal(part.blank,1)
})
test('unverified examples only trigger a new recommendation',()=>{
  const msg={role:'assistant',version:11,text:'ACTIVITY 활동명이 표시되지 않아 확인하기 어려워요. 공지 조회 → 공지 확인으로 묶는 것을 추천해요.'}
  const request=()=>suggest({version:11},{messages:[msg]},false,'선택하기보다 너가 추천해준거로 통합하자')
  assert.match(request(),/다시 추천/)
  msg.text='ACTIVITY 통합 후보: 공지 조회 → 공지 확인'
  assert.match(request(),/미리보기/)
})
