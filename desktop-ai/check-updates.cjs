'use strict'
// Run on a patched copy, using a disposable key and no network or real installer.
const assert=require('node:assert/strict')
const path=require('node:path')
const {generateKeyPairSync,sign,createHash}=require('node:crypto')
const {mkdtempSync,rmSync,writeFileSync}=require('node:fs')
const {tmpdir}=require('node:os')
const root=path.resolve(process.argv[2])
const {target,version}=require(path.join(root,'package.json'))
const {updateService}=require(path.join(root,'updates.cjs'))
const updater=require(path.join(root,'updateRelease.cjs'))
const {checkRelease,download}=updater
const {signedManifest}=require('./sign-update.cjs')
const [archive,manifest]={
  'win32-x64':['Eduprocess-Windows-x64.exe','Eduprocess-update-direct-windows-x64.json'],
  'darwin-arm64':['Eduprocess-Mac-arm64.zip','Eduprocess-update.json'],
  'darwin-x64':['Eduprocess-Mac-x64.zip','Eduprocess-update-mac-x64.json']
}[target]

async function check(profile){
  const {publicKey,privateKey}=generateKeyPairSync('ed25519')
  const file=Buffer.from('test update')
  const sha256=createHash('sha256').update(file).digest('hex')
  const next='9.0.0',channel='preview',bytes=file.length
  const format=target==='win32-x64'?'eduprocess-direct-update-v1':'eduprocess-update-v1'
  const payload=[format,'kr.coral.eduprocess.local',...target.split('-'),next,channel,archive,bytes,sha256]
  const signature=sign(null,Buffer.from(JSON.stringify(payload)),privateKey).toString('base64')
  const meta={schema:1,version:next,target,channel,bytes,sha256,signature}
  const artifact=path.join(profile,archive)
  writeFileSync(artifact,file)
  const fixture={version:next,target,updateChannel:channel}
  const testUpdater={...updater,key:publicKey}
  await assert.rejects(signedManifest(profile,fixture,privateKey,updater),/publisher key/)
  assert.deepEqual(await signedManifest(profile,fixture,privateKey,testUpdater),meta)
  rmSync(artifact)
  if(target==='win32-x64'){
    const oldPayload=['eduprocess-update-v1',...payload.slice(1)]
    const legacy=sign(null,Buffer.from(JSON.stringify(oldPayload)),privateKey).toString('base64')
    assert.throws(()=>updater.authenticate(meta,{...meta,signature:legacy},publicKey),/update-signature/)
  }
  const base='https://github.com/leehongseok0223-design/eduprocess-app/releases/download/v9.0.0/'
  const asset=(name,size)=>({name,size,state:'uploaded',browser_download_url:base+name})
  const binary={...asset(archive,bytes),digest:'sha256:'+sha256}
  const release={tag_name:'v9.0.0',draft:false,prerelease:true,body:'- Test update\n- https://example.org',assets:[binary]}
  let received=0,checks=0
  async function fetcher(url){
    if(url==='https://api.github.com/repos/leehongseok0223-design/eduprocess-app/releases?per_page=20'){
      checks++
      return Response.json([release])
    }
    if(url===base+manifest)return Response.json(meta)
    assert.equal(url,base+archive)
    received++
    return new Response(file)
  }
  const fetchRelease=(current,preview,signal)=>checkRelease(current,preview,signal,fetcher,publicKey,target)
  const states=[]
  const service=updateService({profile,version,fetchRelease,notify:s=>states.push(s.phase),
    install:(item,signal,progress)=>download(item,path.join(profile,archive),signal,progress,fetcher)})
  try{
    const manual=await service.check()
    assert.equal(manual.phase,'unsigned')
    assert.equal(manual.latest,next)
    assert.deepEqual(manual.notes,['Test update'])
    assert.equal(updater.site,'https://github.com/leehongseok0223-design/eduprocess-app/releases')
    assert.equal((await service.prepare()).phase,'unsigned')
    release.assets.push(asset(manifest,300))
    meta.signature=Buffer.alloc(64).toString('base64')
    assert.equal((await service.check()).phase,'invalid')
    assert.equal((await service.prepare()).phase,'invalid')
    assert.equal(received,0)
    meta.signature=signature
    const offer=await service.check()
    assert.equal(offer.phase,'available')
    assert.equal(offer.latest,next)
    assert.deepEqual(offer.notes,['Test update'])
    await Promise.all([service.prepare(),service.prepare(),service.check()])
    assert.equal(service.status().phase,'ready')
    assert.ok(states.includes('downloading'))
    assert.equal((await service.prepare()).phase,'ready')
    assert.equal(received,1)
    assert.equal(checks,3)
    if(target==='win32-x64'&&process.platform==='win32'){
      const {stage}=require(path.join(root,'updateInstall.cjs'))
      const args=[profile,meta,AbortSignal.timeout(5000),()=>{},fetcher,profile]
      const first=await stage(...args)
      const retry=await stage(...args)
      assert.equal(received,2,'Restarting the app should reuse the completed installer')
      assert.equal(retry.archive,first.archive)
    }
  }finally{service.close()}
}
const profile=mkdtempSync(path.join(tmpdir(),'edu-updater-check-'))
check(profile).then(()=>console.log('Verified signed update and single download',target,version))
  .finally(()=>rmSync(profile,{recursive:true,force:true})).catch(err=>{console.error(err);process.exitCode=1})
