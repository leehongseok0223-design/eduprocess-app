'use strict'

// Serialized into the renderer by build.cjs. Never turn arbitrary assistant text into a command.
function previewSuggestion(state, ui, en, input) {
  const agrees = text => /^(?:(?:ㅇㅇ+|응+|네+|예|좋아(?:요)?|그래|오케이|yes|ok(?:ay)?|sure)[,!.~ ]*)?(?:(?:그렇게|이대로|그대로|제안대로|그걸로)?\s*(?:바꿔|바궈|변경|해|진행|적용|수정)(?:해)?\s*(?:줘|줘요|주세요|요)?|그렇게|이대로|그대로|go ahead|please proceed)?[.!~ ]*$/iu.test(text.trim()) && /[가-힣ㅇa-z]/iu.test(text)
  const combine = typeof input==='string' && /^(?:선택하기보다\s*)?(?:(?:너가|네가)\s*)?(?:추천해\s*준|추천한|제안한)\s*(?:거로|걸로|대로|기준으로)\s*(?:통합|묶기|합쳐)(?:하자|해\s*줘|해\s*주세요|줘)?[.! ]*$/u.test(input.trim())
  if (input !== undefined && !agrees(input) && !combine) return
  if (ui.coachProposals || state.analysisJob?.pending) return
  const messages = ui.messages
  const current = msg => msg?.role === 'assistant' && msg.version === state.version &&
    (!msg.status || msg.status === 'completed')
  let proposal = messages.at(-1)
  if (!current(proposal)) return
  if (/^(제안된 변경과 요청한 조건이 일치하지 않아요\.|The proposed changes do not match the request\.)/u.test(proposal.text)) {
    const reply = messages.at(-2)
    if (reply?.role !== 'user' || reply.version !== state.version || !agrees(reply.text) ||
        (proposal.replyTo && proposal.replyTo !== reply.id)) return
    proposal = messages.at(-3)
    if (!current(proposal)) return
  }
  const text = proposal.text.trim()
  if (!/(?:추천해|추천드|제안해|통합 후보|통합할까요|묶을까요|→|권장해|추천합니다|제안합니다|권장합니다|할까요\s*\?|볼까요\s*\?|would you like|shall (we|I)|I recommend|I suggest)/iu.test(text)) return
  for (const key of ['rowIds','columnIds','eventIds']) {
    if (JSON.stringify(proposal.scope?.[key] || []) !== JSON.stringify(ui.selection?.[key] || [])) return
  }
  const activity = /활동명|ACTIVITY|활동|activities/i.test(text) && /통합|묶|합치|그룹|→|merge|group/i.test(text)
  if (combine && !activity) return
  if (activity && !/URL/i.test(text)) {
    if (ui.selection?.rowIds?.length || ui.selection?.columnIds?.length>1) return
    if (/조회되지|표시되지|확인하기 어려|확인할 수 없|예시 명칭/.test(text))
      return combine ? '현재 작업표의 실제 활동명별 건수로 통합 후보를 다시 추천해 줘.' : undefined
    return en ? 'Relabel the activity names according to the previous grouping proposal. Preview matching labels only.' :
      '활동명을 직전에 추천한 분류 기준으로 변경해 줘. 실제 활동명과 일치하는 항목만 미리보기로 보여 줘.'
  }
  if (/URL/i.test(text) && /활동명|activity labels?/i.test(text) && /새(?:로운)?\s*열|열을 새로|별도.*열|new column/i.test(text)) {
    if (ui.selection?.rowIds?.length || ui.selection?.eventIds?.length || ui.selection?.columnIds?.length > 1 ||
        /일부 URL|선택한 행|덮어쓰|원본.{0,10}삭제|선택된 행|selected rows|overwrite/i.test(text)) return
    const format = /대상\s*\+\s*행동/.test(text)
    const cautious = /시청|제출/.test(text) && /페이지 접속/.test(text)
    if (en) return 'Label all URLs in the proposed source column using the proposed activity labels. Keep the original and create a new column named Activity. Preview the changes.'
    return 'URL 열의 모든 URL을 앞에서 제안한 '+(format?'대상 + 행동 형식의 ':'')+'한국어 활동명으로 변환해 줘. 원본은 유지하고 새 열 이름은 활동명으로 해 줘.'+
      (cautious?' 시청이나 제출이 불확실하면 페이지 접속으로 표시해 줘.':'')
  }
  if (!/정리|변환|분류|그룹화|제외|중복|결측|추가|수정|변경|적용|진행|remove|convert|group|apply|proceed|classify/i.test(text)) return
  return en ? 'Preview the worksheet changes from your last proposal with the same columns, scope and conditions. Ask if anything is unclear.' :
    '직전 제안의 대상 열, 범위와 조건을 그대로 사용해 작업표 변경 미리보기를 만들어 줘. 불명확한 조건은 먼저 물어봐 줘.'
}
module.exports = previewSuggestion
