'use strict'
// Extend the pinned 1.3.2 updater. Keep its Ed25519 verification, platform
// checks, bounded download, single-flight service and unsaved-work veto.
module.exports=function patchUpdates(edit,target,release){
  edit('preload.cjs',[
    ["    site:()=>ipcRenderer.invoke('eduprocess:updates','site'),",""]
  ])
  edit('updateRelease.cjs',[
    ["const site='https://leehongseok0223-design.github.io/eduprocess-app/#install';","const {latest}=require('./release-news.cjs');"],
    ['{bundle,site,feed,','{bundle,feed,'],
    // The original Windows setup takes --update. Direct uses Inno Setup.
    // Never let the two clients accept each other's installers.
    ['Eduprocess-update-windows-x64.json','Eduprocess-update-direct-windows-x64.json'],
    ["['eduprocess-update-v1',bundle","[target==='win32-x64'?'eduprocess-direct-update-v1':'eduprocess-update-v1',bundle"],
    ['if(!item)return;',`const news=latest(item?json.filter(r=>r?.tag_name==='v'+item.version):json,
    {target,version:current,updateChannel:allowPreview?'preview':'stable'});
  if(!item){
    if(news)throw Error('update-unsigned');
    return;
  }`],
    ['return authenticate(item,manifest,publicKey);',
     'return {...authenticate(item,manifest,publicKey),notes:news?.notes??[]};']
  ])
  edit('updates.cjs',[
    ['{checkRelease,site}','{checkRelease}'],
    ["else if(action==='site')await shell.openExternal(site);",""],
    ['latest:item?.version,','latest:item?.version,notes:item?.notes,'],
    ["return send(item?'available':error.message==='update-signature'?'invalid':'offline');",
     `if(['update-signature','update-format','update-unsigned'].includes(error.message)){
        item=undefined;
        return send(error.message==='update-unsigned'?'unsigned':'invalid');
      }
      return send(item?'available':'offline');`],
    // The renderer requests the first check after reading the saved preference.
    ['service.schedule(5000)','service.schedule()'],
    ['stage(target,item,signal,progress);','stage(target,item,signal,progress,undefined,profile);'],
    ['rmSync(staged.directory,','if(staged.directory)rmSync(staged.directory,'],
    ['}else rmSync(pending.directory,','}else if(pending.directory)rmSync(pending.directory,'],
    ['const service=updateService({',`const cache=require('./update-cache.cjs');
  cache.prune(profile,version).catch(()=>{});
  const service=updateService({`]
  ])
  edit('updateInstall.cjs',[
    ['stage(target,item,signal,progress,fetcher){','stage(target,item,signal,progress,fetcher,profile){'],
    ['const {archiveName}=releaseFiles(runtime);',`if(process.platform==='win32'&&item.channel==='stable')throw Error('update-signing');
  const archive=await require('./update-cache.cjs').acquire(profile,item,signal,progress,
    (release,file,abort,notify)=>download(release,file,abort,notify,fetcher));
  if(process.platform==='win32')return {target,archive,sha256:item.sha256,bytes:item.bytes,version:item.version};`],
    [`const archive=join(directory,archiveName);
    await download(item,archive,signal,progress,fetcher);
    if(process.platform==='win32'){
      if(item.channel==='stable')throw Error('update-signing');
      return {directory,target,archive,sha256:item.sha256,version:item.version};
    }`,''],
    ['await rm(archive);','']
  ])
  if(target!=='win32-x64')return
  if(release)edit('main.cjs',[
    ["'Eduprocess Desktop'", "path.basename(path.dirname(process.execPath)).toLowerCase()==='eduprocess-ai-1.3.2'?'Eduprocess AI Preview':'Eduprocess Desktop'"]
  ])
  edit('updateInstall.cjs',[
    ["join(local,'Programs','Eduprocess')",
     "join(local,'Programs',require('node:path').basename(dirname(executable)).toLowerCase()==='eduprocess-ai-1.3.2'?'Eduprocess-AI-1.3.2':'EduprocessDirect')"]
  ])
  edit('updates.cjs',[
    ['status,schedule,check,prepare,toggle,', "status,schedule,check,prepare,toggle,failed:()=>send('failed'),"],
    ['restarting=true;',`if(!await cache.verified(pending.archive,pending).catch(()=>false)){
      pending=undefined;
      service.failed();
      return;
    }
    if(win.isDestroyed()||restarting)return;
    restarting=true;`],
    ['cwd:pending.directory',"cwd:require('node:path').dirname(pending.archive)"],
    ["['--update',String(process.pid),pending.version,pending.sha256]",
     "['/SP-','/SILENT','/NORESTART','/NOCLOSEAPPLICATIONS','/DIR='+pending.target,'/EDUUPDATE='+process.pid]"]
  ])
}
