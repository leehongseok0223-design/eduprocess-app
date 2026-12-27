'use strict'
const fs=require('node:fs')
const path=require('node:path')

// Keep the base app's single-flight service, trusted IPC and beforeunload veto.
// MSIX updates come exclusively from StoreContext for the installed package.
module.exports=function patchStoreUpdates(edit,files,src){
  edit('main.cjs',[
    ["if(windows)app.setAppUserModelId('kr.coral.eduprocess.local');",'']
  ])
  edit('preload.cjs',[
    ["site:()=>ipcRenderer.invoke('eduprocess:updates','site'),","store:()=>ipcRenderer.invoke('eduprocess:updates','store'),"]
  ])
  const code=fs.readFileSync(path.join(src,'updates.cjs'),'utf8')
  function section(first,last){
    const i=code.indexOf(first),j=code.indexOf(last,i+1)
    if(i<0||j<=i)throw Error('Unexpected Store updater base: '+first)
    return code.slice(i,j)
  }
  edit('updates.cjs',[
    ["const {spawn}=require('node:child_process');",''],
    [section('const {checkLocation,stage}', 'const day='),''],
    ['notify,install,fetchRelease=checkRelease','notify,install,fetchRelease'],
    ["return send(error.message==='update-location'?'manual':'failed');",
     "return send(error.message==='cancelled'?'available':'failed');"],
    ['dialog,shell,trusted,window})', "dialog,shell,trusted,window,store=require('./store-updates.cjs')})"],
    ["preview:require('./package.json').updateChannel==='preview',",
     'preview:false,fetchRelease:(_version,_preview,signal)=>store.check(signal),'],
    [section('      const target=await checkLocation','      pending=staged;')+'      pending=staged;',
     `      await store.download(signal,progress);
      if(signal.aborted||!window()||window().isDestroyed())throw Error('cancelled');
      pending=true;`],
    ['const preview=service.status().preview;',''],
    [section("buttons:['설치하고 다시 열기'",'    });'),
     `buttons:['종료 후 설치','나중에'],defaultId:0,cancelId:1,
      message:'Eduprocess 업데이트',
      detail:'작업을 저장한 후 진행하세요. 앱을 닫으면 Microsoft Store에서 설치를 확인합니다.',
`],
    ["else if(action==='site')await shell.openExternal(site);",
     "else if(action==='store')await shell.openExternal('ms-windows-store://pdp/?ProductId=9NCK4MT880WW');"],
    [section('    if(!pending)return;', '  });\n  return {\n    start()'),
     '    if(pending&&restarting)store.install();\n'],
    ['service.schedule(5000)','service.schedule()']
  ])
  files.set('store-updates.cjs',fs.readFileSync(path.join(__dirname,'store-updates.cjs'),'utf8'))
}
