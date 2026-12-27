'use strict'
module.exports=function LocalModel({en,active,choose}){
  const tr=(ko,eng)=>en?eng:ko
  const [settings,setSettings]=R.useState(null),[open,toggle]=R.useState(false)
  const [port,changePort]=R.useState('11434'),[models,setModels]=R.useState([])
  const [model,pick]=R.useState(''),[busy,wait]=R.useState(false),[hint,say]=R.useState('')
  R.useEffect(()=>{window.eduLocalAI('settings').then(({config})=>{
    if(config){setSettings(config);changePort(String(config.port))}
  })},[])
  const reset=value=>{changePort(value);setModels([]);pick('');say('')}
  async function run(action){
    wait(true);say('')
    try{
      const result=await window.eduLocalAI(action,Number(port),model)
      if(result.error){
        say(result.error==='chat'?tr('모델의 대화 응답을 확인할 수 없습니다.','Could not verify chat support.'):
          result.error==='missing'?tr('모델 목록을 다시 확인하세요.','Refresh the model list.'):
          tr('이 PC에서 서버가 실행 중인지, 포트가 맞는지 확인하세요.','Check the local server and port.'))
      }else if(result.models){
        setModels(result.models)
        pick(result.models.includes(settings?.model)?settings.model:'')
        if(!result.models.length)say(tr('실행할 모델을 먼저 추가하세요.','Add a model to your server first.'))
      }else if(result.ok){
        setSettings(result.config||null);toggle(false);reset(String(result.config?.port||11434))
        if(result.config)choose('qwen')
        else if(active)choose('manual')
      }
    }catch{say(tr('연결을 확인하지 못했습니다.','Could not verify the connection.'))}
    finally{wait(false)}
  }
  function button(text,click,disabled=false){
    return u.jsx('button',{type:'button',disabled:disabled||busy,onClick:click,children:text})
  }
  return u.jsxs(u.Fragment,{children:[
    u.jsxs('div',{className:'ep-ai-row','data-assistant':'qwen','data-selected':active,children:[
      u.jsx('span',{className:'ep-ai-glyph',children:u.jsx($8,{size:20})}),
      u.jsxs('div',{children:[
        u.jsx('strong',{children:tr('로컬 AI','Local AI')}),
        u.jsx('small',{children:settings?(active?tr('사용 중 · ','Active · '):'')+settings.model+' · '+settings.port:
          tr('이 PC에서 실행 중인 모델을 직접 연결하세요.','Connect a model running on this computer.')})]}),
      button(open?tr('접기','Hide'):settings?tr('연결 설정','Settings'):tr('연결','Connect'),()=>{toggle(!open);say('')})
    ]}),
    open&&u.jsxs('div',{className:'ep-local-settings',children:[
      u.jsx('small',{children:tr('OpenAI 호환 서버 · 이 PC에서만 연결','OpenAI-compatible server on this PC')}),
      u.jsxs('div',{children:[button('Ollama',()=>reset('11434')),button('LM Studio',()=>reset('1234'))]}),
      u.jsxs('div',{children:[u.jsxs('label',{children:['127.0.0.1:',u.jsx('input',{type:'number',min:1024,max:65535,
        'aria-label':tr('포트','Port'),value:port,disabled:busy,onChange:e=>reset(e.target.value)})]}),
        button(tr('모델 조회','List models'),()=>run('list'),!Number.isInteger(+port)||+port<1024||+port>65535)]}),
      models.length>0&&u.jsxs('select',{'aria-label':tr('로컬 모델','Local model'),disabled:busy,value:model,onChange:e=>pick(e.target.value),
        children:[u.jsx('option',{value:'',children:tr('모델 선택','Choose a model')}),models.map(id=>u.jsx('option',{value:id,children:id},id))]}),
      (busy||hint)&&u.jsx('small',{role:'status',children:busy?tr('확인 중…','Checking…'):hint}),
      u.jsxs('div',{children:[models.length>0&&button(tr('연결 후 사용','Connect and use'),()=>run('connect'),!model),
        settings&&button(tr('연결 해제','Disconnect'),()=>run('clear'))]})
    ]})
  ]})
}
