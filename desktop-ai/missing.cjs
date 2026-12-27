'use strict'

// Match only whole-sheet or selected-scope questions. Leave conditional edits to the planner.
module.exports=function missingSummary(message,sheet,selection={},en=false){
  const query=message.normalize('NFKC').trim().replace(/[?!.]+$/,'').replace(/\s+/g,'')
  if(!/^(?:(?:현재|전체)?(?:작업표|시트)(?:에서)?|열별(?:로)?)?(?:결측(?:치|값)?|빈값|빈칸)(?:은|는|이|가|을|를)?(?:어떻게|어디에?|몇개나?)?(?:찾아|찾지|찾나요|찾아요|확인|확인해|보여|알려|있어|있나요|있지|얼마야|개수|갯수|비율|건수)?(?:줘|주세요|해줘|야)?$|^(?:howdoifind|show|find|count|check)(?:all)?(?:missingvalues|blanks|emptycells)$/iu.test(query))return
  const all=/전체|시트|작업표/.test(query)
  const cols=new Set(all?[]:selection?.columnIds),ids=new Set(all?[]:selection?.rowIds)
  const indices=sheet.columns.flatMap((c,i)=>!cols.size||cols.has(c.id)?[i]:[])
  if(cols.size&&indices.length!==cols.size)return
  const counts=indices.map(()=>0)
  let total=0,affected=0
  for(let r=0;r<sheet.rows.length;r++){
    if(ids.size&&!ids.has(sheet.rowIds[r]))continue
    total++
    let found=false
    for(let j=0;j<indices.length;j++){
      if(!String(sheet.rows[r][indices[j]]??'').trim()){counts[j]++;found=true}
    }
    if(found)affected++
  }
  if(ids.size&&total!==ids.size)return
  const scope=cols.size||ids.size?(en?'Selection':'선택 범위'):(en?'Current worksheet':'현재 작업표')
  const number=n=>n.toLocaleString(en?'en-US':'ko-KR')
  const lines=indices.flatMap((i,j)=>{
    if(!counts[j])return []
    const pct=100*counts[j]/total
    return [sheet.columns[i].name+' · '+number(counts[j])+' ('+(pct<0.01?'<0.01':pct.toFixed(2))+'%)']
  })
  return [en?scope+' · '+number(affected)+' of '+number(total)+' rows contain blanks across '+indices.length+' columns.':
    scope+' '+indices.length+'개 열을 확인했어요. '+number(total)+'행 중 '+number(affected)+'행에 빈칸이나 공백만 있는 값이 있어요.',
    ...lines.slice(0,20),...(lines.length>20?[(en?'Additional columns: ':'그 외 결측 열 ')+(lines.length-20)]:[]),
    en?'Select a column and ask again to narrow the scope.':'특정 열만 보려면 열을 선택하고 “결측치 찾아줘”라고 입력하세요.'].join('\n')
}
