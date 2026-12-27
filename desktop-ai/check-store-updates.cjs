'use strict'
// Exercise the packaged IPC and save veto without contacting or changing the Store.
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {EventEmitter}=require('node:events')
const root=path.resolve(process.argv[2])
const pkg=require(path.join(root,'package.json'))
assert.equal(pkg.updateChannel,'store')
for(const file of ['update-public.pem','updateRelease.cjs','updateInstall.cjs','update-cache.cjs']){
  assert.ok(!fs.existsSync(path.join(root,file)),file+' must not be in the Store package')
}
const {registerUpdates}=require(path.join(root,'updates.cjs'))
const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'edu-store-test-'))
async function test(){
  const app=new EventEmitter()
  const phases=[],calls=[]
  const sender={mainFrame:{},send:(event,s)=>phases.push(s.phase)}
  const win={webContents:sender,isDestroyed:()=>false}
  const event={sender,senderFrame:sender.mainFrame}
  let handle,abortQuit=true
  const controller=registerUpdates({app,profile,window:()=>win,trusted:s=>s===sender,
    ipcMain:{handle:(channel,action)=>{assert.equal(channel,'eduprocess:updates');handle=action}},
    shell:{openExternal:url=>calls.push(url)},
    dialog:{showMessageBox:async()=>({response:0}),showMessageBoxSync:()=>{}},
    store:{
      check:async()=>{calls.push('check');return {version:'store'}},
      download:async(_signal,progress)=>{calls.push('download');progress(70)},
      install:()=>calls.push('install')
    }})
  app.quit=()=>{if(abortQuit)assert.equal(controller.preventDiscard(),true);else app.emit('will-quit')}
  for(const action of ['check','download','restart','store']){
    assert.equal(await handle({sender,senderFrame:{}},action),null)
  }
  assert.equal(await handle(event,'site'),null)
  assert.equal((await handle(event,'download')).phase,'idle')
  await Promise.all([handle(event,'check'),handle(event,'check')])
  assert.equal((await handle(event,'status')).phase,'available')
  await Promise.all([handle(event,'download'),handle(event,'download')])
  assert.equal((await handle(event,'download')).phase,'ready')
  assert.ok(phases.includes('downloading'))
  await handle(event,'restart')
  assert.deepEqual(calls,['check','download'])
  abortQuit=false
  await handle(event,'restart')
  assert.deepEqual(calls,['check','download','install'])
  await handle(event,'store')
  assert.equal(calls.at(-1),'ms-windows-store://pdp/?ProductId=9NCK4MT880WW')
}
test().then(()=>console.log('Verified Store-only update, single download and save veto',pkg.version))
  .finally(()=>fs.rmSync(profile,{recursive:true,force:true})).catch(err=>{console.error(err);process.exitCode=1})
