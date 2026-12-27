'use strict'
const repo='leehongseok0223-design/eduprocess-app'
const feed='https://api.github.com/repos/'+repo+'/releases?per_page=20'
const downloads='https://leehongseok0223-design.github.io/eduprocess-app/#install'
const store='https://apps.microsoft.com/detail/9NCK4MT880WW'
const files={'win32-x64':'Eduprocess-Windows-x64.exe','darwin-arm64':'Eduprocess-Mac-arm64.zip','darwin-x64':'Eduprocess-Mac-x64.zip'}
const version=/^v(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/
function compare(a,b){
  const x=a.split('.'),y=b.split('.')
  return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]
}
// Informational only. Never pass release text, links or files to an installer.
function latest(entries,pkg){
  const file=files[pkg.target]
  if(!Array.isArray(entries)||!file||!version.test('v'+pkg.version))throw Error('feed')
  let best
  for(const item of entries){
    const tag=item?.tag_name
    if(typeof tag!=='string'||!version.test(tag)||item.draft!==false||typeof item.prerelease!=='boolean'||
       pkg.updateChannel==='stable'&&item.prerelease||!Array.isArray(item.assets))continue
    const url='https://github.com/'+repo+'/releases/download/'+tag+'/'+file
    if(!item.assets.some(a=>a?.name===file&&a.browser_download_url===url&&a.state==='uploaded'&&a.size>0))continue
    const v=tag.slice(1)
    if(compare(v,best?.version||pkg.version)<=0)continue
    const body=typeof item.body==='string'?item.body.slice(0,4000):''
    const notes=body.split(/\n|(?<=\.)\s+(?=[가-힣A-Z])/).map(s=>s.replace(/^\s*(?:[-*#]+|\d+[.)])\s*/,'').trim())
      .filter(s=>s&&!/https?:|^(기존 앱|Windows에서는|Apple 공증|자동 업데이트)/i.test(s)).slice(0,4).map(s=>s.slice(0,180))
    best={version:v,notes,preview:item.prerelease}
  }
  return best||null
}
function register({ipcMain,trusted,shell,pkg,fetcher=fetch}){
  let checking
  const info={version:pkg.version,store:!!process.windowsStore}
  ipcMain.handle('eduprocess:release-news',async(event,action)=>{
    if(!trusted(event.sender)||event.senderFrame!==event.sender.mainFrame)return null
    if(action==='info')return info
    if(action==='open'){
      await shell.openExternal(info.store?store:downloads)
      return true
    }
    if(action!=='check')return null
    if(!checking)checking=(async()=>{
      const res=await fetcher(feed,{signal:AbortSignal.timeout(12000),redirect:'error',credentials:'omit',
        headers:{'User-Agent':'Eduprocess-Desktop','Accept':'application/vnd.github+json'}})
      if(!res.ok)throw Error('offline')
      return latest(await res.json(),pkg)
    })().finally(()=>{checking=null})
    return checking
  })
}
module.exports={latest,register}
