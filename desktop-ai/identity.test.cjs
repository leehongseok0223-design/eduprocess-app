'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const patchIdentity=require('./patch-identity.cjs')

const original='The configured local model for this EduProcess chat is **${t}**.`:`'+
  '\\uC774 EduProcess \\uB300\\uD654\\uC5D0 \\uC124\\uC815\\uB41C \\uB85C\\uCEEC \\uBAA8\\uB378\\uC740 **${t}**\\uC785\\uB2C8\\uB2E4.'

test('identity names the connected model in both languages',()=>{
  const [en,ko]=patchIdentity(original).split('`:`')
  for(const model of ['Codex','Claude Code','Local AI']){
    assert.equal(ko.replace('${t}',model),'이 대화에 연결된 모델은 **'+model+'**입니다.')
    assert.equal(en.replace('${t}',model),'The model connected to this chat is **'+model+'**.')
  }
})

test('identity patch preserves unrelated local settings and fails on unexpected bundles',()=>{
  const other='The local model is busy.'
  assert.ok(patchIdentity(original+other).endsWith(other))
  assert.throws(()=>patchIdentity(other),/Unexpected desktop identity/)
  assert.throws(()=>patchIdentity(original+original),/Unexpected desktop identity/)
})
