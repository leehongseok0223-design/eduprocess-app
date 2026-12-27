'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const path=require('node:path')
const {tmpdir}=require('node:os')
const {createHash}=require('node:crypto')
const {acquire,verified,prune}=require('./update-cache.cjs')
const bytes=Buffer.from('the verified update')
const item={target:'win32-x64',version:'2.0.0',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}
async function setup(t){
  const profile=await fs.mkdtemp(path.join(tmpdir(),'edu-test-cache-'))
  t.after(()=>fs.rm(profile,{recursive:true,force:true}))
  return profile
}
const write=(_,file)=>fs.writeFile(file,bytes,{flag:'wx'})
const offline=()=>assert.fail('must reuse the verified installer')
test('a new session reuses a completed download and ignores unrelated files on cleanup',async t=>{
  const profile=await setup(t)
  const archive=await acquire(profile,item,AbortSignal.timeout(5000),()=>{},write)
  assert.deepEqual(await fs.readFile(archive),bytes)
  const other=path.join(path.dirname(archive),'unrelated.exe')
  await fs.writeFile(other,'user-file')
  await prune(profile,'1.0.0')
  assert.equal(await acquire(profile,item,AbortSignal.timeout(5000),()=>{},offline),archive)
  await prune(profile,'2.0.0')
  assert.deepEqual(await fs.readdir(path.dirname(archive)),['unrelated.exe'])
})
test('reject same-size tampering and replace the bad cache on retry',async t=>{
  const profile=await setup(t)
  const archive=await acquire(profile,item,AbortSignal.timeout(5000),()=>{},write)
  await fs.writeFile(archive,Buffer.alloc(bytes.length))
  assert.equal(await verified(archive,item),false)
  const next=await acquire(profile,item,AbortSignal.timeout(5000),()=>{},write)
  assert.deepEqual(await fs.readFile(next),bytes)
})
test('a cancelled or interrupted download leaves no installable file',async t=>{
  const profile=await setup(t)
  const controller=new AbortController()
  let folder
  await assert.rejects(acquire(profile,item,controller.signal,()=>{},async(_,file)=>{
    folder=path.dirname(file)
    await write(_,file)
    controller.abort()
  }),{name:'AbortError'})
  assert.deepEqual(await fs.readdir(folder),[])
})
