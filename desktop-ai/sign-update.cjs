'use strict'
// Publisher only. This file is never copied into the application.
const path=require('node:path')
const fs=require('node:fs')
const {createHash,createPrivateKey,createPublicKey,sign}=require('node:crypto')

async function signedManifest(dir,pkg,privateKey,updater){
  const {target,version,updateChannel:channel}=pkg
  if(!createPublicKey(privateKey).equals(updater.key))throw Error('Wrong publisher key')
  if(target==='win32-x64'&&channel!=='preview')throw Error('Expected a Direct preview build')
  const {archiveName}=updater.releaseFiles(target)
  const hash=createHash('sha256')
  let bytes=0
  for await(const chunk of fs.createReadStream(path.join(dir,archiveName))){
    hash.update(chunk)
    bytes+=chunk.length
  }
  const meta={schema:1,version,target,channel,bytes,sha256:hash.digest('hex')}
  meta.signature=sign(null,updater.payload(meta),privateKey).toString('base64')
  updater.authenticate(meta,meta,updater.key)
  return meta
}

async function main([app,assets,keyFile]){
  if(!app||!assets||!keyFile)throw Error('Usage: node desktop-ai/sign-update.cjs <built-app-resources> <release-directory> <private-key.pem>')
  const root=path.resolve(app)
  const pkg=require(path.join(root,'package.json'))
  const updater=require(path.join(root,'updateRelease.cjs'))
  const {manifestName}=updater.releaseFiles(pkg.target)
  const destination=path.join(assets,manifestName)
  const meta=await signedManifest(assets,pkg,createPrivateKey(fs.readFileSync(keyFile)),updater)
  fs.writeFileSync(destination,JSON.stringify(meta)+'\n',{flag:'wx'})
  console.log('Verified update manifest',meta.version,meta.target,meta.channel,destination)
}
if(require.main===module)main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1})
module.exports={signedManifest}
