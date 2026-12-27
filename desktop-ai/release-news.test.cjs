'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {latest}=require('./release-news.cjs')
const pkg={version:'1.3.2',target:'win32-x64',updateChannel:'preview'}
function entry(tag,name='Eduprocess-Windows-x64.exe'){
  const url='https://github.com/leehongseok0223-design/eduprocess-app/releases/download/'
  return {tag_name:tag,draft:false,prerelease:true,body:'- Review columns\n- Use a local model',
    assets:[{name,state:'uploaded',size:10,browser_download_url:url+tag+'/'+name}]}
}
test('extract safe release notes and detect unsigned releases for the selected channel',()=>{
  const result=latest([entry('v1.3.9'),entry('v1.3.11'),entry('v1.3.3')],pkg)
  assert.deepEqual(result,{version:'1.3.11',preview:true,notes:['Review columns','Use a local model']})
  assert.equal(latest([entry('v1.3.11')],{...pkg,updateChannel:'stable'}),null)
})
test('ignore incomplete, old, wrong platform, external and draft releases',()=>{
  const bad=entry('v1.3.5')
  bad.assets[0].browser_download_url='https://example.org/update'
  const arm=entry('v1.3.3','Eduprocess-Mac-arm64.zip')
  assert.equal(latest([bad,arm,entry('v1.3.2'),entry('v1.3.1'),entry('v2-beta'),{...entry('v2.0.0'),draft:true}],pkg),null)
  assert.equal(latest([arm],{...pkg,target:'darwin-arm64'}).version,'1.3.3')
})
