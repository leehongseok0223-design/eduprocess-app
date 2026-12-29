'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const panel=require('./release-panel.cjs')

test('a manual-only release opens instructions instead of the in-app downloader',async()=>{
  for(const phase of ['unsigned','available']){
    const calls=[]
    const api={site:async()=>calls.push('instructions'),download:async()=>calls.push('download')}
    const render=vm.runInNewContext('('+panel.toString()+')',{window:{eduUpdates:api}})
    let index=0
    const react={useRef:current=>({current}),useEffect:()=>{},useState:value=>[index++===0||value,()=>{}]}
    const {popup}=render(react,(type,props,...children)=>({type,props,children}),
      {version:'1.3.2',latest:'1.3.8',enabled:true,phase,preview:true},false)
    const content=popup.children.find(n=>n?.props?.className==='edu-news-body')
    const action=content.children.find(n=>n?.props?.className==='edu-get')
    assert.ok(!action.props.disabled)
    if(phase==='unsigned'){
      assert.match(JSON.stringify(content),/수동 설치/)
      assert.match(action.children[0],/설치 방법/)
    }
    await action.props.onClick()
    assert.deepEqual(calls,phase==='unsigned'?['instructions']:['download'])
  }
})
