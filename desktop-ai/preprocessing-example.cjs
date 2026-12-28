'use strict'

// Embedded in the desktop landing page. Keep the bytes stable so reopening
// the same example can find the user's saved worksheet by its source hash.
module.exports=function preprocessingExample(en){
  const header=en
    ? 'Case ID,Activity,Start Time,End Time,Duration (min),Points,Device,URL'
    : '학번,활동명,시작시각,종료시각,학습시간(분),참여점수,접속기기,URL'
  const activities=[
    ['자료 열람','Read material','files/1',4],
    ['강의 시청','Watch lecture','videos/1',17],
    ['퀴즈 응시','Take quiz','quizzes/1',6],
    ['토론 참여','Join discussion','discussions/1',8],
    ['과제 제출','Submit assignment','assignments/1',3],
    ['피드백 확인','Review feedback','grades/1',2]
  ]
  const devices=en?['Desktop','Mobile','Tablet']:['PC','모바일','태블릿']
  const paths=[[0,1,2,3,4],[1,0,3,2,4],[0,1,2,4,5],[1,2,0,2,4]]
  const rows=[]
  for(let i=0;i<20;i++){
    const id='S'+String(i+1).padStart(3,'0')
    let time=Date.UTC(2026,2,9+Math.floor(i/5),9+i%5,i*7%60)
    const stamp=()=>new Date(time).toISOString().slice(0,19)
    for(const step of paths[i%paths.length]){
      const n=rows.length+1
      const [ko,english,route,minutes]=activities[step]
      const start=stamp(),duration=minutes+(i*3+n)%6
      time+=duration*60000
      const points=n===13?0:2+(n*7+i)%9
      rows.push([id,en?english:ko,start,stamp(),duration,points,devices[i%3],
        'https://learn.example/courses/101/'+route])
      time+=(step===4?24*60:1+n%5)*60000
    }
  }
  // Leave the event mapping usable while providing real cleanup exercises.
  for(const n of [6,34,72])rows[n-1][4]=''
  for(const n of [12,26,51,93])rows[n-1][5]=''
  for(const n of [19,63,87])rows[n-1][6]=''
  for(const n of [23,78])rows[n-1]=rows[n-2].slice()
  return '\uFEFF'+[header,...rows.map(row=>row.join(','))].join('\r\n')+'\r\n'
}
