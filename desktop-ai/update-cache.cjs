'use strict'
const fs=require('node:fs/promises')
const {createReadStream}=require('node:fs')
const {createHash,randomUUID}=require('node:crypto')
const {join}=require('node:path')
const folder=profile=>join(profile,'Verified updates')

async function verified(file,item,signal){
  try{
    const info=await fs.lstat(file)
    if(!info.isFile()||info.size!==item.bytes)return false
    const hash=createHash('sha256')
    for await(const chunk of createReadStream(file,{signal}))hash.update(chunk)
    return hash.digest('hex')===item.sha256
  }catch(error){
    if(error.code==='ENOENT')return false
    throw error
  }
}

// Only the native updater supplies item, after authenticating its manifest.
async function acquire(profile,item,signal,progress,download){
  const dir=folder(profile)
  await fs.mkdir(dir,{recursive:true,mode:0o700})
  if(!(await fs.lstat(dir)).isDirectory())throw Error('update-location')
  const file=join(dir,item.version+'-'+item.sha256+(item.target==='win32-x64'?'.exe':'.zip'))
  signal.throwIfAborted()
  if(await verified(file,item,signal)){
    progress(100)
    return file
  }
  const partial=join(dir,randomUUID()+'.part')
  try{
    // download() already enforces the signed byte limit and SHA-256 while streaming.
    await download(item,partial,signal,progress)
    signal.throwIfAborted()
    await fs.rename(partial,file)
    return file
  }finally{await fs.rm(partial,{force:true})}
}

async function prune(profile,version){
  const dir=folder(profile)
  if(!(await fs.lstat(dir)).isDirectory())return
  for(const name of await fs.readdir(dir)){
    const match=/^(\d+\.\d+\.\d+)-[a-f0-9]{64}\.(?:exe|zip)$/.exec(name)
    if(match&&match[1].localeCompare(version,'en',{numeric:true})<=0)await fs.unlink(join(dir,name))
  }
}
module.exports={acquire,verified,prune}
