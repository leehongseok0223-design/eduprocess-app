'use strict'
const fs=require('node:fs')
const path=require('node:path')

function createLocalAI(fetcher=fetch){
  let file, config=null
  const validPort=p=>Number.isInteger(p)&&p>=1024&&p<=65535
  const validModel=m=>typeof m==='string'&&m.length>0&&m.length<=200&&m.trim()===m&&!/[\x00-\x1f\x7f]/.test(m)
  function init(profile){
    file=path.join(profile,'local-ai.json')
    config=null
    try{
      const {port,model}=JSON.parse(fs.readFileSync(file,'utf8'))
      if(validPort(port)&&validModel(model))config={port,model}
    }catch{}
  }
  function address(port){
    if(!validPort(port))throw Error('invalid port')
    return 'http://127.0.0.1:'+port+'/v1'
  }
  async function list(port){
    const res=await fetcher(address(port)+'/models',{redirect:'error',signal:AbortSignal.timeout(4000)})
    if(!res.ok)throw Error('offline')
    const {data}=await res.json()
    return [...new Set(data.map(item=>item?.id).filter(validModel))].slice(0,500)
  }
  async function handle(action,port,model){
    try{
      if(action==='settings')return {config}
      if(action==='clear'){
        fs.rmSync(file,{force:true})
        config=null
        return {ok:true}
      }
      if(action!=='list'&&action!=='connect')return {error:'invalid'}
      const models=await list(port)
      if(action==='list')return {models}
      if(!models.includes(model))return {error:'missing'}
      const res=await fetcher(address(port)+'/chat/completions',{
        method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',
        signal:AbortSignal.timeout(60000),body:JSON.stringify({model,stream:false,
          messages:[{role:'user',content:'Reply OK.'}],max_tokens:16})})
      if(!res.ok)return {error:'chat'}
      const reply=await res.json()
      if(reply.model!==model||!reply.choices?.[0]?.message)return {error:'chat'}
      fs.writeFileSync(file,JSON.stringify({port,model}),{mode:0o600})
      config={port,model}
      return {ok:true,config}
    }catch{return {error:'offline'}}
  }
  function current(){
    if(!config)throw Error('local-model-not-configured')
    return {...config,url:address(config.port)+'/chat/completions'}
  }
  return {init,handle,current}
}
module.exports={...createLocalAI(),createLocalAI}
