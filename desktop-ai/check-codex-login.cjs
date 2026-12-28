'use strict'
// Exercise the packaged Windows host through its local session route. No
// real user profile, installed CLI, browser or external network is needed.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {tmpdir}=require('node:os')
const root=path.resolve(process.argv[2])
const local=fs.mkdtempSync(path.join(tmpdir(),'edu-test-login-'))
process.env.LOCALAPPDATA=local
process.env.NODE_ENV='desktop'

async function check(){
  const cli=path.join(local,'codex.exe')
  require(path.join(root,'client.cjs')).resolveClient=async tool=>tool==='codex'?cli:undefined
  const {startDesktopHost,DESKTOP_ORIGIN}=require(path.join(root,'host.cjs'))
  let calls=0,closed=false
  const codexLogin={
    async open(file,env){
      calls++
      assert.equal(file,cli)
      assert.equal(env.CODEX_HOME,path.join(local,'Eduprocess Desktop','clients','codex'))
      assert.ok(fs.statSync(env.CODEX_HOME).isDirectory())
      if(calls===1)throw Error('browser failed')
    },
    close(){closed=true}
  }
  const host=await startDesktopHost(path.join(root,'dist'),{codexLogin})
  try{
    const session=await host.handle(new Request(DESKTOP_ORIGIN+'/api/local/preprocessing/session'))
    const {token}=await session.json()
    const login=key=>host.handle(new Request(DESKTOP_ORIGIN+'/api/desktop/ai',{
      method:'POST',headers:{'Content-Type':'application/json','X-EduProcess-Local-Token':key},
      body:JSON.stringify({action:'login',assistant:'codex'})
    }))
    assert.equal((await login('invalid')).status,403)
    assert.equal(calls,0)
    assert.equal((await login(token)).status,503)
    assert.deepEqual(await (await login(token)).json(),{ok:true})
    assert.equal(calls,2)
  }finally{host.close()}
  assert.ok(closed)
  console.log('Verified Windows Codex sign-in route, isolated profile, failure and retry')
}
check().finally(()=>fs.rmSync(local,{recursive:true,force:true})).catch(err=>{console.error(err);process.exitCode=1})
