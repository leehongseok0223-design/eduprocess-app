'use strict'

// Only categorical activity counts from the current working version, never whole records.
function activityCounts(request,sheet,mapping,mask){
  const {message,history=[],selection,columns,protectedColumnIds=[]}=request
  const topic=/(?:활동|activity|activities|이벤트명)/iu
  const intent=/(?:통합|묶|합치|합칠|그룹|분류|추천|종류|목록|명칭|활동명|빈도|건수|구성|merge|group|consolidat|frequency|list|labels?)/iu
  const previous=history.slice(-4).map(x=>x.text).join(' ')
  const follow=topic.test(previous)&&intent.test(previous)&&
    /^(?:이거|여기|이걸|이렇게|다시|선택했|추천|그렇게|직전|확인해|보여|해줘|이대로|ㅇㅇ|응|네|좋아|진행|그대로|위에서|앞에서|선택하기보다|해당|적용|통합|yes|go ahead|here|preview)/iu.test(message.trim())
  if(!(topic.test(message)&&intent.test(message))&&!follow)return []
  const relevant=columns.filter(c=>/^(?:activity(?:[ _-]?(?:name|label))?|이벤트명|(?:학습\s*)?활동(?:\s*(?:명|이름))?)$/iu.test(c.name.trim())||c.id===mapping?.activityColumn)
  const chosen=relevant.filter(c=>selection.columnIds.includes(c.id))
  const named=relevant.filter(c=>message.toLowerCase().includes(c.name.toLowerCase()))
  const candidates=chosen.length?chosen:named.length?named:relevant
  if(candidates.length!==1)return []
  const col=candidates[0]
  if(protectedColumnIds.includes(col.id)||mapping?.caseColumns?.includes(col.id))return []
  const index=sheet.columns.findIndex(c=>c.id===col.id)
  if(index<0)return []
  const counts=new Map()
  let blank=0,omitted=0
  for(const row of sheet.rows){
    const label=String(row[index]??'')
    if(!label.trim()){blank++;continue}
    if(label.length>120||/https?:\/\/|www\.|@|[\r\n\t]|\d{7,}|[?&]\w+=/iu.test(label)){omitted++;continue}
    counts.set(label,(counts.get(label)||0)+1)
    if(counts.size>1000)return []
  }
  const entries=[]
  for(const [label,count] of counts){
    if(mask(label,col.id,col.name)!==label){omitted+=count;continue}
    entries.push([label,count])
  }
  if(!entries.length)return []
  entries.sort((a,b)=>b[1]-a[1])
  const parts=[[]]
  let size=0,included=0
  for(const entry of entries){
    const length=JSON.stringify(entry).length+1
    if(size+length>2350){
      if(parts.length>=3)break
      parts.push([]);size=0
    }
    parts.at(-1).push(entry);size+=length;included++
  }
  return parts.map((labels,i)=>({kind:'activity-counts',status:'success',text:JSON.stringify({
    version:request.version,columnId:col.id,column:col.name.slice(0,80),scope:'current working sheet',
    rows:sheet.rows.length,blank,omitted,complete:!omitted&&included===entries.length,
    part:i+1,parts:parts.length,labels
  })}))
}
module.exports=activityCounts
