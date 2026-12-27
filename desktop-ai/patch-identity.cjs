'use strict'
const assert=require('node:assert/strict')

// The desktop host uses the same identity reply for Codex, Claude Code and
// local inference. Keep model selection and the local-only settings intact.
module.exports=function patchIdentity(source){
  const before='The configured local model for this EduProcess chat is **${t}**.`:`'+
    '이 EduProcess 대화에 설정된 로컬 모델은 **${t}**입니다.'.replace(/[가-힣]/g,c=>
      '\\u'+c.charCodeAt(0).toString(16).toUpperCase())
  const after='The model connected to this chat is **${t}**.`:`이 대화에 연결된 모델은 **${t}**입니다.'
  assert.equal(source.split(before).length,2,'Unexpected desktop identity reply')
  return source.replace(before,()=>after)
}
