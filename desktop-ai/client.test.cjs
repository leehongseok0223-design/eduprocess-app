const test = require('node:test')
const assert = require('node:assert/strict')
const {installer,resolveClient,candidates} = require('./client.cjs')

test('allow only the two exact package IDs and serialize installs', async()=>{
  let complete
  const install = installer((file,args,opts,cb)=>{
    assert.equal(opts.shell,false)
    assert.equal(args[2],'Anthropic.ClaudeCode')
    complete = cb
  })
  assert.equal(await install('codex --force'),'blocked')
  const pending = install('claude')
  assert.equal(await install('codex'),'blocked')
  complete(null)
  assert.equal(await pending,'done')
  const missing = installer((file,args,opts,cb)=>cb({code:'ENOENT'}))
  assert.equal(await missing('codex'),'no-winget')
})

test('WinGet candidate wins over incompatible version and missing files are skipped', async()=>{
  const winget = candidates('codex',[]).find(f=>f.includes('codex-x86_64'))
  const run = async(file,args)=>({code:0,out:args[0]==='--version'?'0.180.0':file===winget?'--sandbox':''})
  const stat = async file=>({isFile:()=>file===winget||file==='old.exe'})
  assert.equal(await resolveClient('codex',['old.exe'],run,['--sandbox'],stat),winget)
  assert.equal(await resolveClient('claude',[],run,[],stat),undefined)
})
