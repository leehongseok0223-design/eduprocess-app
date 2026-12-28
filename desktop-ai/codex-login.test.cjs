'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {EventEmitter}=require('node:events')
const {PassThrough}=require('node:stream')
const {setImmediate:tick}=require('node:timers/promises')
const {createCodexLogin}=require('./codex-login.cjs')

const callback='http://127.0.0.1:1455/auth/callback'
const url='https://auth.openai.com/oauth/authorize?redirect_uri='+encodeURIComponent(callback)+'&state=test'
const env={CODEX_HOME:'app-specific-profile'}
function setup(t,browser=async()=>{}){
  const requests=[],opened=[],completed=[],children=[]
  const login=createCodexLogin({
    version:'1.0.0',
    launch:(file,args,options)=>{
      assert.equal(file,'codex.exe')
      assert.deepEqual(args,['app-server'])
      assert.equal(options.env,env)
      assert.equal(options.shell,false)
      assert.equal(options.windowsHide,true)
      const child=Object.assign(new EventEmitter(),{
        stdin:new PassThrough(),stdout:new PassThrough(),kill(){this.killed=true}
      })
      child.stdin.on('data',data=>requests.push(JSON.parse(data)))
      children.push(child)
      return child
    },
    openExternal:value=>{opened.push(value);return browser()},
    notify:success=>completed.push(success)
  })
  t.after(login.close)
  const send=message=>children.at(-1).stdout.write(JSON.stringify(message)+'\n')
  const start=()=>login.open('codex.exe',env)
  const authorize=(authUrl=url)=>{
    send({id:1,result:{}})
    send({id:2,result:{type:'chatgpt',loginId:'test-id',authUrl}})
  }
  return {start,send,authorize,children,requests,opened,completed,login}
}

test('waits for a validated URL and browser acknowledgement, then refreshes only the matching login',async t=>{
  const browser=Promise.withResolvers()
  const {start,send,children,requests,opened,completed}=setup(t,()=>browser.promise)
  let success=false
  const pending=start().then(()=>{success=true})
  const again=start()
  const [child]=children
  child.emit('spawn')
  await tick()
  assert.equal(success,false)
  assert.equal(requests[0].method,'initialize')
  send({id:1,result:{}})
  assert.deepEqual(requests.slice(1),[{method:'initialized'},{id:2,method:'account/login/start',params:{type:'chatgpt'}}])
  const reply=JSON.stringify({id:2,result:{type:'chatgpt',authUrl:url,loginId:'test-id'}})
  child.stdout.write('{"method":"unrelated"}\r\n'+reply.slice(0,44))
  child.stdout.write(reply.slice(44)+'\n')
  await tick()
  assert.deepEqual(opened,[url])
  assert.equal(success,false)
  browser.resolve()
  await Promise.all([pending,again])
  await start()
  assert.equal(children.length,1)
  assert.deepEqual(opened,[url,url])
  const method='account/login/completed'
  send({method,params:{loginId:'another',success:true}})
  assert.deepEqual(completed,[])
  send({method,params:{loginId:'test-id',success:true}})
  child.emit('exit',0)
  assert.deepEqual(completed,[true])
  assert.ok(child.stdin.writableEnded)
  assert.ok(!child.killed)
})

test('early process exit, protocol errors and browser failure never report an opened window',async t=>{
  const {start,send,authorize,children,completed}=setup(t,async()=>{throw Error('private URL')})
  for(const fail of [
    child=>{child.emit('spawn');child.emit('exit',1)},
    child=>child.emit('error',Error('private path')),
    child=>child.stdin.emit('error',Error('epipe')),
    child=>child.stdout.write('bad JSON\n'),
    child=>child.stdout.write('x'.repeat(129*1024)),
    ()=>send({id:1,error:{code:-1}}),
    ()=>{send({id:1,result:{}});send({id:2,error:{code:-2}})},
    ()=>authorize()
  ]){
    const pending=start()
    fail(children.at(-1))
    await assert.rejects(pending,{message:'personal-unavailable'})
  }
  assert.deepEqual(completed,[])
})

test('never opens untrusted schemes, hosts, credentials or external callbacks',async t=>{
  const {start,authorize,opened}=setup(t)
  for(const candidate of [
    'file:///private','javascript:alert(1)',url.replace('https:', 'http:'),
    url.replace('openai.com','openai.com.example'),url.replace('openai.com','openai.com:8080'),
    url.replace('auth.','secret@auth.'),url.replace('127.0.0.1','example.com'),
    url.replace('callback','unexpected'),url+'&redirect_uri=https://example.com','https://auth.openai.com/'
  ]){
    const pending=start()
    authorize(candidate)
    await assert.rejects(pending,{message:'personal-unavailable'})
  }
  assert.deepEqual(opened,[])
})

test('closing the host before the pending browser handoff prevents a stale window',async t=>{
  const {start,authorize,opened,login}=setup(t)
  const pending=start()
  authorize()
  login.close()
  await assert.rejects(pending,/personal-unavailable/)
  assert.deepEqual(opened,[])
})

test('abandoned attempts expire, release the listener and allow a new login',async t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const {start,authorize,completed,children,login}=setup(t)
  const stalled=start()
  t.mock.timers.tick(15000)
  await assert.rejects(stalled,/personal-unavailable/)
  const pending=start()
  authorize()
  await pending
  t.mock.timers.tick(300000)
  assert.ok(children[1].killed)
  assert.deepEqual(completed,[false])
  const retry=start()
  login.close()
  await assert.rejects(retry,/personal-unavailable/)
  assert.ok(children[2].killed)
})
