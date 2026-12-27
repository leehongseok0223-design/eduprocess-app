'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {worksheetQuestion,missingEvidence}=require('./missing.cjs')
const sheet={columns:[{id:'c0',name:'학번'},{id:'c1',name:'점수'}],
  rows:[['private',' '],['',null],['123',0]],rowIds:['a','b','c']}

test('questions and short topics go to the conversation without generating an answer',()=>{
  for(const text of ['결측치','결측치는 뭐야','결측치란 뭐야?', '결측치 뭥', '결측치가 뭔가요?','결측값은 무엇인가요？',
    '결측치란?', '결측치가 어떤 뜻이야?', '결측치에 대해 알려줘', '결측치가 뭔지에 대해 설명해 주세요.',
    '여기서결측치는 뭥','여기서 결측치는 뭐야?', '이 파일의 결측치는 뭔지', '이 자료의 결측값은 뭐예요?',
    '이 파일에 결측치가 몇 개 있는지 알려줘', '여기서 결측치 수는 몇 개야?', '이 파일엔 결측치가 없어?',
    '결측치는 어떻게 찾아', '점수 열 결측치 찾아줘','지금 말한 결측치가 무슨 의미야',
    '결측치를 지우면 어떤 문제가 생겨?', '결측치는 보통 어떻게 처리해', '결측치 제거 방법 알려줘',
    '결측치를 0으로 채워도 돼?', '결측치가 아닌데 왜 빈칸으로 표시됐지?', '결측치 처리할 때 주의할 점은?',
    'How should I handle missing data?', 'What is a missing value?', 'What are the missing values in this file?',
    'find missing values','How do I replace missing values?'])
    assert.equal(worksheetQuestion(text),'missing',text)
  for(const text of ['정규화는 뭐야','중복이 뭔지','표준화란?', '역채점 뜻','What is normalization?'])
    assert.equal(worksheetQuestion(text),'explain',text)
})
test('the latest exchange can make an otherwise ambiguous follow-up about the file relevant',()=>{
  const history=[{role:'user',text:'결측치가 뭔가요?'},{role:'assistant',text:'기록되지 않은 정보를 말합니다.'}]
  for(const text of ['그러면 이 파일은?', '여기서는?', '그럼 몇 개야', '이 데이터에서는 어때요?', 'What about this sheet?']){
    assert.equal(worksheetQuestion(text,history),'missing',text)
    assert.notEqual(worksheetQuestion(text,[]),'missing')
  }
  assert.notEqual(worksheetQuestion('이 파일의 학번은 몇 개야?',history),'missing')
  assert.notEqual(worksheetQuestion('이 파일은?',history.concat([{text:'다른 주제'},{text:'다른 답'}])),'missing')
})
test('edits, including conditional and mixed requests, still reach the planner',()=>{
  for(const text of ['결측치 0으로 채워줘','결측 행 제거','점수 열 결측치를 중앙값으로 대체해줘',
    'find missing values and delete rows', '이 파일에서 결측치 삭제해줘','여기서 결측치는 평균으로 바꿔',
    '결측치가 뭔지 설명하고 빈 행을 지워줘','결측치가 뭐야? 그리고 0으로 채워줘',
    '결측치를 0으로 채워주고 결과를 설명해줘','빈칸을 지운 다음에 뭐가 바뀌었는지 설명해줘',
    'explain missing values and delete rows with blanks', '결측치 지우는 미리보기 만들어줘',
    '이 파일에서 결측치가 3개 이상이면 제외해줘','빈칸이 있는 행을 필터링해 줘','이 열의 결측치 처리 미리보기',
    '점수 열을 정규화해줘','URL 열을 활동명으로 바꿔줘', 'fill blanks with 0', 'drop rows with nulls'])
    assert.equal(worksheetQuestion(text),undefined,text)
})
test('the model gets current counts, never an answer or a row or column value',()=>{
  const result=missingEvidence(sheet,{},'여기서결측치는 뭥')
  assert.deepEqual(result,{scope:'worksheet',rows:3,columns:2,affectedRows:2,missingCells:3,
    byColumn:[{id:'c0',missing:1,percent:33.33},{id:'c1',missing:2,percent:66.67}],omitted:0})
  assert.doesNotMatch(JSON.stringify(result),/private|123|학번|점수|결측치|답변/)
  const clean=missingEvidence({...sheet,rows:[[0,false],['0','NA'],['-','정상']]},{},'이 파일의 결측치')
  assert.equal(clean.missingCells,0)
  assert.deepEqual(clean.byColumn,[])
})
test('respect the selection unless the whole file is requested and reject stale references',()=>{
  const scope={rowIds:['b'],columnIds:['c1']}
  const chosen=missingEvidence(sheet,scope,'결측치 찾아줘')
  assert.equal(chosen.scope,'selection')
  assert.equal(chosen.affectedRows,1)
  assert.deepEqual(chosen.byColumn,[{id:'c1',missing:1,percent:100}])
  for(const text of ['전체 시트에서 결측치 찾아줘','이 파일의 결측치는 뭔지','여기서결측치는 뭥','What about this sheet?']){
    const all=missingEvidence(sheet,scope,text)
    assert.equal(all.scope,'worksheet',text)
    assert.equal(all.missingCells,3)
  }
  assert.equal(missingEvidence(sheet,{rowIds:['stale']},'결측치 찾아줘'),undefined)
  assert.equal(missingEvidence(sheet,{columnIds:['stale']},'결측치 찾아줘'),undefined)
})
test('rare blanks are nonzero and wide worksheets have bounded evidence with exact totals',()=>{
  const rows=Array(47830).fill(['0'])
  rows[0]=['']
  const result=missingEvidence({columns:[{name:'점수',id:'c1'}],rows},{},'결측치는 어떻게찾아')
  assert.equal(result.affectedRows,1)
  assert.equal(result.byColumn[0].percent,'<0.01')
  const wide=missingEvidence({columns:Array.from({length:150},(_,i)=>({id:'c'+i})),rows:[[]]},{},'결측치')
  assert.equal(wide.missingCells,150)
  assert.equal(wide.omitted+wide.byColumn.length,150)
  assert.ok(JSON.stringify(wide).length<2500)
})
