'use strict'
// Serialized into the renderer by the builder. No Node APIs in this component.
module.exports=function useReleasePanel(R,h,native,en){
  const updates=window.eduUpdates,store=!!updates?.store
  const t=(ko,english)=>en?english:ko
  const autoKey='edu.news.auto',skipKey='edu.news.skip'
  const [visible,setVisible]=R.useState(false)
  const [error,setError]=R.useState(false)
  const modal=R.useRef(null),started=R.useRef(false),shown=R.useRef(null),busy=R.useRef(false)
  const {phase,latest,notes=[],preview,progress=0,enabled}=native||{}
  const checking=phase==='checking',receiving=phase==='downloading',ready=phase==='ready'

  async function check(manual){
    setError(false)
    try{
      const result=await updates.check()
      if(!result)throw Error()
      if(manual&&result.latest)setVisible(true)
    }catch{setError(true)}
  }
  R.useEffect(()=>{
    if(!native||started.current)return
    started.current=true
    // Respect the startup opt-out from older previews without a native service.
    if(enabled&&localStorage.getItem(autoKey)==='off'){
      updates.setAutomatic(false).catch(()=>setError(true))
    }else if(enabled)check(false)
  },[native])
  R.useEffect(()=>{
    if(!enabled||!['available','unsigned'].includes(phase)||shown.current===latest||!latest)return
    shown.current=latest
    if(store||localStorage.getItem(skipKey)!==latest)setVisible(true)
  },[enabled,phase,latest])
  R.useEffect(()=>{
    if(!visible||!latest)return
    const dialog=modal.current
    if(!dialog)return
    const show=()=>{
      if(!dialog.open&&!document.querySelector('dialog[open]:not(.ep-preferences)'))dialog.showModal()
    }
    show()
    document.addEventListener('close',show,true)
    return ()=>{document.removeEventListener('close',show,true);dialog.close()}
  },[visible,latest])
  if(!native)return {}

  const hide=()=>setVisible(false)
  async function run(action){
    if(busy.current)return
    busy.current=true
    setError(false)
    try{
      if(!await action())throw Error()
    }catch{setError(true)}
    finally{busy.current=false}
  }
  const label=receiving?(progress===100?t('설치 파일 확인 중…','Verifying…'):t('다운로드 중 ','Downloading ')+progress+'%'):
    ready?(store?t('종료 후 설치','Close and install'):t('설치 후 재시작','Install and restart')):
    phase==='failed'?t('다시 시도','Retry'):
    phase==='unsigned'?t('릴리스에서 설치 방법 보기','View installation instructions'):
    phase==='manual'?t('다시 확인','Check again'):t('업데이트하기','Update')
  const summary=error?t('요청을 완료하지 못했습니다. 다시 시도하세요.','Could not complete the request. Please try again.'):
    checking?t('확인 중…','Checking…'):
    phase==='offline'?t('연결을 확인한 뒤 다시 시도하세요.','Check your connection and try again.'):
    phase==='invalid'?t('업데이트 서명을 확인하지 못했습니다.','Could not verify the update signature.'):
    phase==='unsigned'?t('새 버전은 수동 설치만 지원합니다. 작업을 저장하고 앱을 종료한 뒤 릴리스 안내에 따라 설치하세요.','Manual installation only. Save your work and quit the app before following the release instructions.'):
    phase==='manual'?(updates.windows?
      t('설치된 Eduprocess 폴더에서 앱을 다시 열어 주세요.','Reopen Eduprocess from its installation folder.'):
      t('Eduprocess.app을 응용 프로그램 폴더로 옮긴 후 다시 열어 주세요.','Move Eduprocess.app to Applications and reopen it.')):
    phase==='failed'?t('다운로드 또는 파일 확인에 실패했습니다. 다시 시도하세요.','Download or verification failed. Please try again.'):
    ready?t('설치 준비 완료','Ready to install')+(store?'':' · v'+latest):
    receiving?label:
    latest?t('새 버전','New version')+(store?'':' · v'+latest):
    phase==='current'?t('최신 버전입니다.','You’re up to date.'):null
  const setting=h('section',{className:'ep-update-setting','aria-label':t('프로그램 업데이트','App updates')},
    h('div',null,h('strong',null,'Eduprocess v'+native.version),
      h('button',{type:'button',disabled:checking,onClick:()=>ready?run(updates.restart):receiving?setVisible(true):check(true)},
        ready?label:receiving?t('진행 상황 보기','View progress'):t('업데이트 확인','Check for updates'))),
    h('label',null,h('input',{type:'checkbox',role:'switch',checked:enabled,onChange:async ev=>{
      const value=ev.target.checked
      try{
        if(!await updates.setAutomatic(value))throw Error()
        localStorage.setItem(autoKey,value?'on':'off')
        if(!value)setVisible(false)
        setError(false)
      }catch{setError(true)}
    }}),t('시작할 때 업데이트 확인','Check for updates at startup')),
    summary&&h('p',{role:'status'},summary),
    latest&&!receiving&&h('button',{type:'button',className:'edu-show-news',onClick:()=>setVisible(true)},t('업데이트 안내','View update')),
    store&&h('p',null,t('Microsoft Store를 통해 이 앱을 업데이트합니다.','Updates are provided by Microsoft Store.')),
    store&&(phase==='offline'||phase==='failed')&&h('button',{type:'button',onClick:()=>run(updates.store)},
      t('Microsoft Store에서 확인','Check Microsoft Store')))
  const popup=visible&&latest&&h('dialog',{ref:modal,className:'edu-release','aria-labelledby':'edu-release-title',onCancel:hide},
    h('div',{className:'edu-sky','aria-hidden':true},h('span',null,'🚀')),
    h('button',{type:'button',className:'edu-close',onClick:hide,'aria-label':t('닫기','Close')},'×'),
    h('div',{className:'edu-news-body'},
      h('h2',{id:'edu-release-title'},t('Eduprocess 업데이트','Eduprocess update'),!store&&h('small',null,'v'+latest)),
      h('ol',null,...(notes.length?notes:[store?t('Microsoft Store에 설치할 수 있는 업데이트가 있습니다.','An update is available from Microsoft Store.'):t('새 버전이 공개되었습니다.','A new version is available.')]).map((note,i)=>h('li',{key:i},note))),
      h('p',null,t('현재 버전','Installed')+' v'+native.version+' · '+(preview?t('시험판입니다. 설치 전에 작업을 저장하세요.','Preview release. Save your work before installing.'):
        t('설치 전에 작업을 저장하세요.','Save your work before installing.'))),
      (error||phase==='failed'||phase==='manual'||phase==='unsigned'||ready)&&h('p',{role:'status',className:'edu-status'},summary),
      receiving&&h('progress',{max:100,value:progress,'aria-label':t('다운로드 진행률','Download progress')}),
      h('button',{type:'button',className:'edu-get',disabled:receiving||checking,
        onClick:()=>run(ready?updates.restart:phase==='unsigned'?updates.site:phase==='manual'?updates.check:updates.download)},label),
      h('footer',null,h('button',{type:'button',onClick:hide},t('나중에','Later')),
        receiving?h('button',{type:'button',onClick:()=>updates.cancel().catch(()=>setError(true))},t('다운로드 취소','Cancel download')):
        !store&&!ready&&h('button',{type:'button',onClick:()=>{localStorage.setItem(skipKey,latest);hide()}},t('이 버전 건너뛰기','Skip this version')))))
  return {setting,popup}
}
