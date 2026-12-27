'use strict'

// These two functions are serialized into the worksheet client. A topic or
// question is not permission to edit, and the text of the answer belongs to the model.
function worksheetQuestion(message,history=[]){
  const text=message.normalize('NFKC').trim()
  const compact=text.replace(/\s+/gu,'').replace(/[?!.~…]+$/u,'')
  const missing=/결측|빈\s*(?:값|셀|칸|행)|비어\s*있|\b(?:missings?|nulls?|blanks?|empty (?:cells?|rows?))\b/iu
  const follow=/^(?:그럼|그러면|그렇다면|그래서|근데|그런데|그리고)?(?:여기서?|(?:이|현재|전체|내)?(?:시트|작업표|자료|파일|데이터셋?))?(?:에서|에|의)?(?:는|은|도)?(?:어때요?|몇개(?:야|예요|지)?|얼마나있어|보여줘|알려줘)?$/u
  const topic=missing.test(text)||!!compact&&
    (follow.test(compact)||/^(?:what|how) about (?:this|the|my) (?:file|sheet|dataset)\??$/iu.test(text))&&
    history.slice(-2).some(item=>missing.test(item.text))
  // A compound request can end in a question even though a preceding clause
  // requests an edit. Leave it intact for the planner to validate.
  if(/(?:채워|지워|바꿔|삭제해|제거해|적용해)(?:주고|준뒤)|(?:지운|채운|바꾼|제거한|삭제한|적용한)(?:뒤|다음)/u.test(compact)||
    /\b(?:and|then)\s+(?:fill|delete|replace|drop|remove|apply)\b/iu.test(text))return
  const asks=/(?:뭐(?:야|예요|에요|지|니|죠|임|냐)?|뭥|뭔(?:지|가요?|데요?)|무엇(?:인지|인가요?|입니까)?|이?란|뜻|의미|설명해(?:줘요?|주세요)?|어떻게돼|해도될까)$/u.test(compact)||
    /면.{0,40}(?:어떤|어떻|어때|왜|될까)|^(?:what|why|how|when|where|which|should I|explain)\b/iu.test(text)
  if(asks)return topic?'missing':'explain'
  if(!topic)return
  if(/(?:어떻게|어떤|왜|방법|이유|주의할점|도돼|도될까|해야하나)/u.test(compact)&&
    !/(?:채워|지워|바꿔|처리해|삭제해|제거해|적용해|만들어)(?:줘|주세요)$|미리보기/u.test(compact))return 'missing'
  // Let explicit edits and mixed requests go through the existing validation and preview.
  if(/미리\s*보기|채우|채워|대체|대입|보간|입력|넣어|지우|지워|삭제|제거|없애|제외|빼줘|버려|바꾸|바꿔|수정|변경|변환|추가|만들|표시|필터|남겨|정리|처리해|적용|실행|정규화|표준화|\b(?:fill|replace|impute|insert|remove|delete|drop|exclude|change|filter|keep|create|add|flag|apply|preview)\b/iu.test(text))return
  return 'missing'
}

// Supply only counts and column IDs. The already redacted worksheet profile
// maps those IDs to names. Never copy raw headers, cell contents or row IDs.
function missingEvidence(sheet,selection,message){
  const all=/(?:여기서|여기에서는?|파일|시트|작업표|자료|데이터|전체|\b(?:file|sheet|worksheet|dataset|all)\b)/iu.test(message)&&
    !/(?:선택|고른|\bselected\b)/iu.test(message)
  const cols=new Set(all?[]:selection?.columnIds),ids=new Set(all?[]:selection?.rowIds)
  const indices=sheet.columns.flatMap((c,i)=>!cols.size||cols.has(c.id)?[i]:[])
  if(cols.size&&indices.length!==cols.size)return
  const counts=indices.map(()=>0)
  let rows=0,affectedRows=0,missingCells=0
  for(let r=0;r<sheet.rows.length;r++){
    if(ids.size&&!ids.has(sheet.rowIds?.[r]))continue
    rows++
    const before=missingCells
    for(let j=0;j<indices.length;j++){
      if(!String(sheet.rows[r][indices[j]]??'').trim()){counts[j]++;missingCells++}
    }
    if(before!==missingCells)affectedRows++
  }
  if(ids.size&&rows!==ids.size)return
  const byColumn=[]
  let omitted=0
  for(let j=0;j<indices.length;j++){
    const missing=counts[j]
    if(!missing)continue
    const id=sheet.columns[indices[j]].id
    if(byColumn.length>=30||!/^[cd]\d{1,20}$/u.test(id)){omitted++;continue}
    const pct=100*missing/rows
    byColumn.push({id,missing,percent:pct<0.01?'<0.01':Number(pct.toFixed(2))})
  }
  return {scope:cols.size||ids.size?'selection':'worksheet',rows,columns:indices.length,affectedRows,missingCells,byColumn,omitted}
}
module.exports={worksheetQuestion,missingEvidence}
