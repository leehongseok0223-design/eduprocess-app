'use strict'
const assert = require('node:assert/strict')
const source = require('node:fs').readFileSync(process.argv[2], 'utf8')
const start = source.indexOf('function p1(e,t){')
const end = source.indexOf('function d1(e)', start)
assert(start > 0 && end > start && end - start < 5200, 'Unexpected chat handler')
// Exercise the compiled handler without starting Electron or sending a request.
const reply = require('node:vm').runInNewContext('(' + source.slice(start, end) + ')')
for (const model of ['Codex', 'Claude Code', 'Local AI']) {
  for (const message of ['너 누구야', '너는 누구니?', '모델명 알려줘', '지금 무슨 AI야?']) {
    assert.equal(reply({message}, model)?.message, '이 대화에 연결된 모델은 **' + model + '**입니다.')
  }
  for (const message of ['Who are you?', 'Which model do you use?']) {
    assert.equal(reply({language: 'en', message}, model)?.message,
      'The model connected to this chat is **' + model + '**.')
  }
  assert.equal(reply({message: '결측치 찾아줘'}, model), undefined)
  assert.equal(reply({message: '너 누구야', summaryOnly: true}, model), undefined)
  assert.equal(reply({message: '너 누구야', discussionTarget: 'message'}, model), undefined)
}
assert.equal(reply({message: '너 누구야'}, ''), undefined)
console.log('Verified connected-model replies in the packaged host.')
