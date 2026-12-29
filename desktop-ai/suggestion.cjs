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
  if (/시트에 미리 표시했어요\.|Worksheet preview ready\.|label_url_paths\s*·/iu.test(text)) return
  for (const key of ['rowIds','columnIds','eventIds']) {
    if (JSON.stringify(proposal.scope?.[key] || []) !== JSON.stringify(ui.selection?.[key] || [])) return
  }
  // Match the scope, conversion, preservation and output separately. Any
  // additional condition must stay with the planner, never become "all URLs".
  const urlLabels=/URL/i.test(text) && /활동명|activity labels?/i.test(text)
  if (urlLabels) {
    if (combine || ui.selection?.rowIds?.length || ui.selection?.eventIds?.length || ui.selection?.columnIds?.length > 1 ||
        /(?:일부|특정|선택한|선택된)\s*(?:URL|주소|행|셀)|덮어쓰|원본.{0,10}삭제|selected (?:rows|cells)|overwrite/iu.test(text)) return
    // The local planner recognizes this request without giving a provider a
    // chance to broaden it. Only the count and an enumerated language cross.
    const clean=text.normalize('NFKC').replace(/\*\*/g,'').replace(/\s+/gu,' ')
    const limited=/^(?:첫|처음)\s*([1-9]\d*)\s*개\s*URL(?:을|만)\s*(영어|영문|한국어|한글)\s*활동명으로\s*새(?:로운)?\s*열에\s*(?:추가|표시)(?:해\s*볼까요|할까요)\?$/iu.exec(clean) ||
      /^(?:shall we|would you like to) add the first ([1-9]\d*) URLs? as (English|Korean) activity labels? in a new column\?$/iu.exec(clean)
    if(limited){
      if(!Number.isSafeInteger(Number(limited[1])))return
      const language=/^(?:영어|영문|English)$/iu.test(limited[2])?'영어':'한국어'
      return '원본을 유지하고 첫 '+limited[1]+'개 URL만 새 열에 '+language+' 활동명으로 변환해 줘.'
    }
    if(/(?:URL|주소)만(?!으로)/iu.test(clean))return
    const compact=clean.replace(/[\s*'“”‘’,"\x60]/gu,'')
    const preserve=/(?:기존|원본)URL[은을](?:그대로)?(?:유지|보존)하(?:면서|고)/iu
    const convert=/URL열(?:의|에있는)(?:모든|전체)(?:주소|URL)[을를](?:한국어|한글)활동명으로(?:(?:변환|변경)하(?:고|여)|바꿔)/iu
    const output=/^(?:활동명열을(?:새로)?(?:추가|생성)|새열활동명에표시)/u
    const ask=/^(?:할까요|하는(?:방식으로)?미리보기를(?:만들까요|만들어(?:드릴|볼)까요))\?$/u
    if (preserve.test(compact) && convert.test(compact)) {
      const rest=compact.replace(preserve,'').replace(convert,'')
      if (output.test(rest) && ask.test(rest.replace(output,''))) {
        // This syntax routes to the built-in label_url_paths preview and verifier.
        return '원본을 유지하고 URL 열의 모든 주소를 새 열에 한국어 활동명으로 변환해 줘.'
      }
    }
    // A confirmation with extra conditions must not fall through to the
    // more general recommendation below, which covers the entire column.
    if (/[?？]|미리보기/u.test(compact)) return
    // Only an explicit full-column recommendation can request full coverage.
    // A reported number of distinct URLs is descriptive, not a row limit.
    if (!/(?:모든|전체)\s*URL|\ball URLs?\b|현재\s*[\d,]+종의\s*URL/iu.test(clean) ||
        /(?:첫|처음|마지막|일부|특정|선택|제외|중에서|만\s*대상|조건|시작하|포함하|또는|영어|영문)|\d\s*(?:개|행|건)|\b(?:first|last|only|except|where|if|selected|English|Korean)\b/iu.test(clean))return
  }
  if (!/(?:추천해|추천드|제안해|통합 후보|통합할까요|묶을까요|→|권장해|추천합니다|제안합니다|권장합니다|할까요\s*\?|볼까요\s*\?|would you like|shall (we|I)|I recommend|I suggest)/iu.test(text)) return
  const activity = /활동명|ACTIVITY|활동|activities/i.test(text) && /통합|묶|합치|그룹|→|merge|group/i.test(text)
  if (combine && !activity) return
  if (activity && !/URL/i.test(text)) {
    if (ui.selection?.rowIds?.length || ui.selection?.columnIds?.length>1) return
    if (/조회되지|표시되지|확인하기 어려|확인할 수 없|예시 명칭/.test(text))
      return combine ? '현재 작업표의 실제 활동명별 건수로 통합 후보를 다시 추천해 줘.' : undefined
    return en ? 'Relabel the activity names according to the previous grouping proposal. Preview matching labels only.' :
      '활동명을 직전에 추천한 분류 기준으로 변경해 줘. 실제 활동명과 일치하는 항목만 미리보기로 보여 줘.'
  }
  if (urlLabels && /새(?:로운)?\s*열|열을 새로|별도.*열|new column/i.test(text)) {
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
