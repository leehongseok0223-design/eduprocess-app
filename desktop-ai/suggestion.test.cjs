const test=require('node:test')
const assert=require('node:assert/strict')
const preview=require('./suggestion.cjs')
const state={version:3}
const proposal={id:'a',role:'assistant',version:3,status:'completed',scope:{},
  text:"현재 2,406종의 URL을 ‘대상 + 행동’ 형태로 통일하는 것을 추천해요.\nURL만으로 실제 시청이나 제출 여부를 확인할 수 없다면 ‘페이지 접속’으로 구분하는 게 정확해요.\n원본 URL은 유지하고 ‘활동명’ 열을 새로 만들어 분류하는 것을 추천해요."}
const ui={messages:[proposal]}
const confirmUrl={...proposal,text:'URL 열의 모든 주소를 한국어 활동명으로 변환하고, 기존 URL은 유지하면서 ‘활동명’ 열을 새로 추가하는 방식으로 미리보기를 만들까요?'}
test('a concrete URL confirmation keeps the whole column, Korean labels and original in the preview',()=>{
  const messages=[{...proposal,text:'저는 URL을 알아보기 쉬운 활동명으로 변환한 뒤 학습 경로를 분석하는 것부터 추천해요. 우선 이 자료는 어떤 수업에서 수집한 데이터인가요?'},
    {role:'user',version:3,text:'직전 제안의 대상 열, 범위와 조건을 그대로 사용해 작업표 변경 미리보기를 만들어 줘. 불명확한 조건은 먼저 물어봐 줘.'},
    confirmUrl]
  const request=preview(state,{messages},false,'ㅇㅇ')
  assert.match(request,/URL 열의 모든 주소/)
  assert.match(request,/원본.*유지/)
  assert.match(request,/한국어 활동명/)
  assert.match(request,/새 열에/)
  assert.equal(preview(state,{messages},false),request)
  assert.equal(preview(state,{messages},true,'네'),request)
  for(const text of [
    '원본 URL을 보존하고 URL 열의 모든 URL을 한국어 활동명으로 바꿔 새 열 ‘활동명’에 표시하는 미리보기를 만들어 드릴까요?',
    '**URL** 열의 전체 주소를 한글 활동명으로 변환하고 기존 URL은 그대로 유지하면서 "활동명" 열을 추가할까요?'
  ])assert.equal(preview(state,{messages:[{...confirmUrl,text}]},false,'ㅇㅇ'),request)
  const retry=[...messages,{role:'user',id:'ok',version:3,text:'ㅇㅇ'},
    {...proposal,replyTo:'ok',text:'제안된 변경과 요청한 조건이 일치하지 않아요. 시트에 적용하지 않았어요. 대상 열과 조건을 확인해 주세요.'}]
  assert.equal(preview(state,{messages:retry},false,'응'),request)
})
test('a preview question alone cannot turn a qualified URL request into whole-sheet edits',()=>{
  for(const question of ['어떤 미리보기를 만들까요?', 'URL 열을 바꿀까요, 활동명 열을 만들까요?',
    ...['일부 주소','선택한 행의 주소','알려진 URL만'].map(s=>confirmUrl.text.replace('모든 주소',s)),
    confirmUrl.text.replace('기존 URL은 유지하면서','원본을 삭제하고'),
    confirmUrl.text.replace('한국어','영어 또는 한국어'),
    confirmUrl.text.replace('모든 주소','첫 100개 주소').replace('만들까요','만들어 볼까요'),
    confirmUrl.text.replace('모든 주소','모든 주소 중 /course/로 시작하는 주소').replace('만들까요','만들어 드릴까요'),
    confirmUrl.text.replace('한국어','영어').replace('만들까요','만들어 볼까요'),
    confirmUrl.text.replace('‘활동명’','‘임시 활동명’').replace('만들까요','만들어 볼까요'),
    confirmUrl.text.replace('모든 주소','특정 주소').replace('만들까요','만들어 볼까요'),
    confirmUrl.text.replace('모든 주소','알려진 URL만').replace('만들까요','만들어 볼까요')]){
    assert.equal(preview(state,{messages:[{...confirmUrl,text:question}]},false,'ㅇㅇ'),undefined,question)
  }
  const selection={rowIds:['r1']}
  assert.equal(preview(state,{messages:[{...confirmUrl,scope:selection}],selection},false,'ㅇㅇ'),undefined)
  assert.equal(preview(state,{messages:[confirmUrl]},false,'ㅇㅇ, 대신 원본에 덮어써'),undefined)
})
test('a completed preview is not another suggestion to execute',()=>{
  const text='URL → 활동명 열에서 47,830개 값을 한국어 활동명으로 변환 · 남은 URL 0개\n1. label_url_paths · 47830 → 47830행 · 5 → 6열\n\n시트에 미리 표시했어요.'
  const previewed={messages:[{...confirmUrl,text}]}
  assert.equal(preview(state,previewed,false),undefined)
  assert.equal(preview(state,previewed,false,'ㅇㅇ'),undefined)
})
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
test('short assent and the preview button preserve the URL limit, language and destination',()=>{
  const bundled=Function('return ('+preview.toString()+')')()
  for(const [text,expected] of [
    ['첫 10개 URL을 영어 활동명으로 새 열에 추가해 볼까요?', '원본을 유지하고 첫 10개 URL만 새 열에 영어 활동명으로 변환해 줘.'],
    ['첫 10개 URL만 영어 활동명으로 새 열에 추가해 볼까요?', '원본을 유지하고 첫 10개 URL만 새 열에 영어 활동명으로 변환해 줘.'],
    ['처음 3개 URL을 한국어 활동명으로 새 열에 추가할까요?', '원본을 유지하고 첫 3개 URL만 새 열에 한국어 활동명으로 변환해 줘.'],
    ['Shall we add the first 7 URLs as English activity labels in a new column?', '원본을 유지하고 첫 7개 URL만 새 열에 영어 활동명으로 변환해 줘.']
  ]) {
    const messages=[{...proposal,text}]
    for(const input of [undefined,'ㅇㅇ','이대로 적용','yes'])for(const en of [true,false]){
      assert.equal(bundled(state,{messages},en,input),expected)
    }
    assert.equal(bundled(state,{messages},false,'네, 나머지도 적용해'),undefined)
    assert.equal(bundled({...state,version:4},{messages},false,'ㅇㅇ'),undefined)
    assert.equal(bundled(state,{messages,coachProposals:{}},false,'이대로 적용'),undefined)
  }
})
test('no whole-column fallback for unsupported URL scopes or instructions',()=>{
  for(const text of [
    '첫 0개 URL을 영어 활동명으로 새 열에 추가해 볼까요?',
    '첫 10개 URL을 영어 활동명으로 새 열에 추가해 볼까요? 나머지 행은 삭제합니다.',
    '마지막 10개 URL을 한국어 활동명으로 새 열에 추가해 볼까요?',
    'URL 중 /course/로 시작하는 주소를 한국어 활동명으로 새 열에 추가해 볼까요?',
    '영어 또는 한국어 활동명으로 모든 URL을 새 열에 추가해 볼까요?',
    'Shall we add the last 8 URLs as English activity labels in a new column?',
    '첫 3개 URL을 영어 활동명으로 새 열에 넣는 것을 추천해요.'
  ]) assert.equal(preview(state,{messages:[{...proposal,text}]},false,'ㅇㅇ'),undefined,text)
})
