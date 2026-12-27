'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const summary=require('./missing.cjs')
const sheet={columns:[{id:'c0',name:'학번'},{id:'c1',name:'점수'}],
  rows:[['private',' '],['',null],['123',0]],rowIds:['a','b','c']}
test('missing questions count rows once and never return cell values',()=>{
  const answer=summary('결측치는 어떻게찾아',sheet)
  assert.match(answer,/3행 중 2행/)
  assert.match(answer,/점수 · 2 \(66.67%\)/)
  assert.doesNotMatch(answer,/private/)
})
test('respect selection and explicit whole worksheet',()=>{
  const scope={rowIds:['b'],columnIds:['c1']}
  assert.match(summary('결측치 찾아줘',sheet,scope),/1행 중 1행/)
  assert.match(summary('전체 시트에서 결측치 찾아줘',sheet,scope),/3행 중 2행/)
  assert.equal(summary('결측치 찾아줘',sheet,{rowIds:['stale']}),undefined)
})
test('edits, named fields and conditional requests stay with planner',()=>{
  for(const text of ['결측치 0으로 채워줘','결측 행 제거','점수 열 결측치 찾아줘','find missing values and delete rows'])
    assert.equal(summary(text,sheet),undefined)
})
test('rare missing values are never shown as zero percent',()=>{
  const rows=Array(47830).fill(['0'])
  rows[0]=['']
  const result=summary('결측치는 어떻게찾아',{columns:[{name:'점수',id:'c1'}],rows})
  assert.match(result,/47,830행 중 1행/)
  assert.ok(result.includes('<0.01%'))
})
