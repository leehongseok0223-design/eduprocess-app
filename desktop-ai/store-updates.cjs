'use strict'
const {execFile,spawn}=require('node:child_process')
const path=require('node:path')
const helper=()=>path.join(process.resourcesPath,'StoreUpdate.exe')

// These fixed verbs are the only inputs. The helper queries its own MSIX
// identity and lets Windows own the package cache and the consent dialogs.
function request(action,signal,progress){
  return new Promise((resolve,reject)=>{
    const child=execFile(helper(),[action],{signal,windowsHide:true,maxBuffer:32768},(error,stdout)=>{
      if(error)return reject(error)
      const result=stdout.trim().split(/\r?\n/).pop()
      if(result==='cancelled')return reject(Error('cancelled'))
      resolve(result)
    })
    if(progress){
      let pending=''
      child.stdout.setEncoding('utf8')
      child.stdout.on('data',chunk=>{
        const lines=(pending+chunk).split(/\r?\n/)
        pending=lines.pop()
        for(const line of lines)if(/^(?:\d{1,2}|100)$/.test(line))progress(Number(line))
      })
    }
  })
}
async function check(signal){
  const result=await request('check',signal)
  if(result==='current')return
  if(result!=='available')throw Error('store-unavailable')
  // StorePackageUpdate describes the installed package, not the future version.
  return {version:'store'}
}
async function download(signal,progress){
  if(await request('download',signal,progress)!=='ready')throw Error('store-download')
}
function install(){
  const child=spawn(helper(),['install'],{detached:true,stdio:'ignore',windowsHide:true})
  child.on('error',()=>{})
  child.unref()
}
module.exports={check,download,install}
