const test = require('node:test')
const assert = require('node:assert/strict')
const {installer,resolveClient,candidates} = require('./client.cjs')

test('allow only the two exact package IDs and serialize installs', async()=>{
  let complete
  const install = installer((file,args,opts,cb)=>{
    assert.equal(opts.shell,false)
    assert.equal(args[2],'Anthropic.ClaudeCode')
    complete = cb
  }, "win32", "test")
  assert.equal(await install('codex --force'),'blocked')
  const pending = install('claude')
  assert.equal(await install('codex'),'blocked')
  complete(null)
  assert.equal(await pending,'done')
  const missing = installer((file,args,opts,cb)=>cb({code:'ENOENT'}),'win32','test')
  assert.equal(await missing('codex'),'no-winget')
})

test('WinGet candidate wins over incompatible version and missing files are skipped', async()=>{
  const winget = candidates('codex',[],'test').find(f=>f.includes('codex-x86_64'))
  const run = async(file,args)=>({code:0,out:args[0]==='--version'?'0.180.0':file===winget?'--sandbox':''})
  const stat = async file=>({isFile:()=>file===winget||file==='old.exe'})
  assert.equal(await resolveClient('codex',['old.exe',winget],run,['--sandbox'],stat,'win32'),winget)
  assert.equal(await resolveClient('claude',[],run,[],stat),undefined)
})
test('macOS uses the matching Homebrew cask and checks installation first',async()=>{
  for (const [tool,cask,installed] of [['codex','codex',true],['claude','claude-code',false]]) {
    const calls=[]
    const install=installer((file,args,opts,done)=>{
      assert.match(file,/^\/(opt\/homebrew|usr\/local)\/bin\/brew$/)
      assert.equal(opts.shell,false)
      calls.push(args)
      done(!installed && args[0]==='list'?{code:1}:null)
    },'darwin')
    assert.equal(await install(tool),'done')
    assert.deepEqual(calls,[['list','--cask',cask],[installed?'upgrade':'install','--cask',cask]])
  }
  assert.equal(await installer((f,a,o,cb)=>cb({code:'ENOENT'}),'darwin')('codex'),'no-brew')
})

test('macOS ignores writable or non-executable binaries before probing versions',async()=>{
  const stat=async file=>({isFile:()=>true,uid:0,mode:{unsafe:0o777,plain:0o644,safe:0o755}[file]})
  const calls=[]
  const run=async file=>{calls.push(file);return {code:0,out:'1.0.0'}}
  assert.equal(await resolveClient('claude',['unsafe','plain','safe'],run,[],stat,'darwin'),'safe')
  assert.deepEqual(calls,['safe','safe'])
})
