'use strict'
// Serialized into the renderer by the builder. No Node APIs in this component.
module.exports=function useReleasePanel(R,h,native,en,showSettings){
  const api=window.eduNews
  const t=(ko,english)=>en?english:ko
  const [info,setInfo]=R.useState(null),[item,setItem]=R.useState(null)
  const [phase,setPhase]=R.useState('idle'),[visible,setVisible]=R.useState(false)
  const modal=R.useRef(null),started=R.useRef(false)
  const autoKey='edu.news.auto',skipKey='edu.news.skip'
  const [enabled,toggle]=R.useState(()=>localStorage.getItem(autoKey)!=='off')
  const auto=native?.enabled??enabled
  async function check(manual){
    setPhase('checking')
    try{
      if(manual&&window.eduUpdates.check)window.eduUpdates.check().catch(()=>{})
      const next=await api.check()
      setItem(next)
      setPhase(next?'available':'current')
      if(next&&(manual||localStorage.getItem(skipKey)!==next.version))setVisible(true)
    }catch{setPhase('offline')}
  }
  R.useEffect(()=>{
    if(!api||started.current)return
    started.current=true
    Promise.all([api.info(),window.eduUpdates.status().catch(()=>null)]).then(([details,state])=>{
      setInfo(details)
      if(state?.enabled??enabled)check(false)
    }).catch(()=>setPhase('offline'))
  },[])
  R.useEffect(()=>{
    if(!visible||!item)return
    const dialog=modal.current
    if(!dialog)return
    const show=()=>{
      if(!dialog.open&&!document.querySelector('dialog[open]:not(.ep-preferences)'))dialog.showModal()
    }
    show()
    document.addEventListener('close',show,true)
    return ()=>{document.removeEventListener('close',show,true);dialog.close()}
  },[visible,item])
  if(!info)return {}
  const signed=!!item&&native?.latest===item.version&&['available','downloading','ready','failed'].includes(native?.phase)
  const open=async()=>{
    try{await api.open();setVisible(false)}catch{setPhase('offline')}
  }
  const summary=phase==='checking'?t('확인 중…','Checking…'):
    phase==='offline'?t('연결을 확인한 뒤 다시 시도하세요.','Check your connection and try again.'):
    item?t('새 버전','New version')+' · v'+item.version:
    phase==='current'?t('새로 공개된 버전이 없습니다.','No newer release found.'):null
  const setting=h('section',{className:'ep-update-setting', 'aria-label':t('프로그램 업데이트','App updates')},
    h('div',null,h('strong',null,'Eduprocess v'+info.version),
      h('button',{type:'button',disabled:phase==='checking',onClick:()=>check(true)},
        t('업데이트 확인','Check for updates'))),
    h('label',null,h('input',{type:'checkbox',role:'switch',checked:auto,onChange:async ev=>{
      const value=ev.target.checked
      try{
        if(native&&!await window.eduUpdates.setAutomatic(value))throw Error()
        localStorage.setItem(autoKey,value?'on':'off')
        toggle(value)
        if(!value)setVisible(false)
      }catch{setPhase('offline')}
    }}),t('시작할 때 업데이트 확인','Check for updates at startup')),
    summary&&h('p',{role:'status'},summary),
    item&&h('button',{type:'button',className:'edu-show-news',onClick:()=>setVisible(true)},t('업데이트 안내','View update')),
    info.store&&h('p',null,t('설치와 업데이트는 Microsoft Store에서 관리합니다.','Microsoft Store manages installation and updates.')))
  const hide=()=>setVisible(false)
  const popup=visible&&item&&h('dialog',{ref:modal,className:'edu-release','aria-labelledby':'edu-release-title',onCancel:hide},
    h('div',{className:'edu-sky','aria-hidden':true},h('span',null,'🚀')),
    h('button',{type:'button',className:'edu-close',onClick:hide,'aria-label':t('닫기','Close')},'×'),
    h('div',{className:'edu-news-body'},
      h('h2',{id:'edu-release-title'},t('Eduprocess 업데이트','Eduprocess update'),h('small',null,'v'+item.version)),
      h('ol',null,...(item.notes.length?item.notes:[t('새 버전이 공개되었습니다.','A new version is available.')]).map((note,i)=>h('li',{key:i},note))),
      h('p',null,t('현재 버전','Installed')+' v'+info.version+' · '+(info.store?
        t('Microsoft Store 반영 시점은 다를 수 있습니다.','Availability in Microsoft Store may vary.'):
        item.preview?t('시험판입니다. 설치 전에 작업을 저장하세요.','Preview release. Save your work before installing.'):
        t('설치 전에 작업을 저장하세요.','Save your work before installing.'))),
      h('button',{type:'button',className:'edu-get',onClick:signed?()=>{hide();showSettings()}:open},
        info.store?t('Microsoft Store에서 확인','Check Microsoft Store'):signed?t('업데이트 설정 열기','Open update settings'):t('다운로드 페이지 열기','Open download page')),
      h('footer',null,h('button',{type:'button',onClick:hide},t('나중에','Later')),
        h('button',{type:'button',onClick:()=>{localStorage.setItem(skipKey,item.version);hide()}},t('이 버전 건너뛰기','Skip this version')))))
  return {setting,popup}
}
