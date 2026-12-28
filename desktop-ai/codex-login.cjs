'use strict'
const {spawn}=require('node:child_process')
const {tmpdir}=require('node:os')

// Only the local Codex app-server supplies this URL. Keep it out of the
// renderer, error messages and logs, including the per-attempt OAuth state.
function browserURL(value){
  const url=new URL(value)
  if(!['https://auth.openai.com','https://chatgpt.com'].includes(url.origin)||
    url.protocol!=='https:'||url.username||url.password||url.hash)throw Error('invalid-login')
  const redirects=url.searchParams.getAll('redirect_uri')
  if(redirects.length!==1)throw Error('invalid-callback')
  const callback=new URL(redirects[0])
  if(callback.protocol!=='http:'||!['127.0.0.1','localhost','[::1]'].includes(callback.hostname)||
    !callback.port||callback.username||callback.password||callback.pathname!=='/auth/callback')
    throw Error('invalid-callback')
  return url.href
}

// One browser sign-in at a time. Codex owns the loopback listener and writes
// its credentials to the same isolated CODEX_HOME used by "login status".
function createCodexLogin({openExternal,version,notify,launch=spawn}){
  let active
  function open(file,env){
    if(active)return active.show()
    const child=launch(file,['app-server'],{
      env,cwd:tmpdir(),shell:false,windowsHide:true,stdio:['pipe','pipe','ignore']
    })
    const ready=Promise.withResolvers()
    let buffer='',initialized=false,loginId,url,opened=false,opening
    const session=active={show,stop}
    let timer=setTimeout(stop,15000)
    function stop(success=false){
      if(active!==session)return
      active=undefined
      clearTimeout(timer)
      child.stdin.end()
      if(child.exitCode==null){
        // After success let Codex flush the browser response and exit on EOF.
        if(success){
          const fallback=setTimeout(()=>child.kill(),3000)
          child.once('exit',()=>clearTimeout(fallback))
        }else child.kill()
      }
      if(opened)notify(success)
      else ready.reject(Error('personal-unavailable'))
    }
    function show(){
      if(!url)return ready.promise
      if(opening)return opening
      opening=Promise.resolve().then(()=>{
        if(active!==session)throw Error('personal-unavailable')
        return openExternal(url)
      }).then(()=>{
        opening=undefined
        if(active!==session)throw Error('personal-unavailable')
        if(!opened){
          opened=true
          clearTimeout(timer)
          timer=setTimeout(stop,5*60*1000)
          ready.resolve()
        }
      },()=>{stop();throw Error('personal-unavailable')})
      return opening
    }
    const send=message=>child.stdin.write(JSON.stringify(message)+'\n')
    function receive({id,result,error,method,params}){
      if(id===1&&!initialized){
        if(error||!result)return stop()
        initialized=true
        send({method:'initialized'})
        send({id:2,method:'account/login/start',params:{type:'chatgpt'}})
      }else if(id===2&&initialized&&!loginId){
        if(error||result?.type!=='chatgpt'||typeof result.loginId!=='string'||!result.loginId)return stop()
        url=browserURL(result.authUrl)
        loginId=result.loginId
        show().catch(()=>{})
      }else if(method==='account/login/completed'&&loginId&&params?.loginId===loginId){
        stop(params.success===true)
      }
    }
    const failed=()=>stop()
    child.once('error',failed)
    child.once('exit',failed)
    child.stdin.on('error',failed)
    child.stdout.on('error',failed)
    child.stdout.setEncoding('utf8').on('data',chunk=>{
      if(active!==session)return
      buffer+=chunk
      if(buffer.length>128*1024)return stop()
      const lines=buffer.split('\n')
      buffer=lines.pop()
      try{
        for(const line of lines)if(active===session&&line.trim())receive(JSON.parse(line))
      }catch{stop()}
    })
    send({id:1,method:'initialize',params:{clientInfo:{name:'eduprocess',title:'Eduprocess',version}}})
    return ready.promise
  }
  return {open,close:()=>active?.stop()}
}
module.exports={createCodexLogin}
