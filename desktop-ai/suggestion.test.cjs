const test=require('node:test')
const assert=require('node:assert/strict')
const preview=require('./suggestion.cjs')
const state={version:3}
const proposal={id:'a',role:'assistant',version:3,status:'completed',scope:{},
  text:"현재 2,406종의 URL을 ‘대상 + 행동’ 형태로 통일하는 것을 추천해요.\nURL만으로 실제 시청이나 제출 여부를 확인할 수 없다면 ‘페이지 접속’으로 구분하는 게 정확해요.\n원본 URL은 유지하고 ‘활동명’ 열을 새로 만들어 분류하는 것을 추천해요."}
const ui={messages:[proposal]}
test('button and short replies request the same URL preview',()=>{
  const request=preview(state,ui,false)
  assert.match(request,/원본은 유지하고 새 열 이름은 활동명/)
  assert.match(request,/대상 \+ 행동/)
  assert.match(request,/페이지 접속/)
  for(const text of ['응','좋아','그렇게 해','ㅇㅇ','ㅇㅇ그렇게 바궈','ㅇㅇ 그렇게 바꿔줘','네!','이대로 적용'])
    assert.equal(preview(state,ui,false,text),request,text)
})
test('retry the rejected short reply, not a different request',()=>{
  const user={role:'user',version:3,id:'b',text:'ㅇㅇ그렇게 바궈'}
  const error={role:'assistant',version:3,replyTo:'b',text:'제안된 변경과 요청한 조건이 일치하지 않아요. 시트에 적용하지 않았어요. 대상 열과 조건을 확인해 주세요.'}
  const retry={messages:[proposal,user,error]}
  assert.equal(preview(state,retry,false,'응'),preview(state,ui,false))
  user.text='일부만 적용해 줘'
  assert.equal(preview(state,retry,false,'응'),undefined)
})
test('no expansion on stale, ambiguous or revised requests',()=>{
  for(const text of ['아니','응, 원본도 바꿔','수정 요청','', 'ㅇㅇ 하지마','어떻게 해?'])
    assert.equal(preview(state,ui,false,text),undefined)
  assert.equal(preview({version:4},ui,false,'네'),undefined)
  assert.equal(preview({...state,analysisJob:{pending:{}}},ui,false,'네'),undefined)
  assert.equal(preview(state,{...ui,selection:{columnIds:['c0']}},false,'네'),undefined)
  assert.equal(preview(state,{messages:[{...proposal,text:'어떤 데이터를 사용할까요?'}]},false,'네'),undefined)
})
