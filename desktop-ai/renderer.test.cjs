'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {tmpdir}=require('node:os')
const load=require('./renderer.cjs')
const inputs=require('./renderer-input.json')

test('the renderer requires matching build products and fails before changing the stage',t=>{
  const dir=fs.mkdtempSync(path.join(tmpdir(),'edu-renderer-'))
  const old=process.env.EDUPROCESS_RENDERER
  t.after(()=>{
    fs.rmSync(dir,{recursive:true,force:true})
    if(old===undefined)delete process.env.EDUPROCESS_RENDERER
    else process.env.EDUPROCESS_RENDERER=old
  })
  delete process.env.EDUPROCESS_RENDERER
  assert.throws(()=>load(dir,dir,false),/EDUPROCESS_RENDERER/)
  process.env.EDUPROCESS_RENDERER=dir
  const wrong=path.join(dir,Object.keys(inputs)[0])
  fs.mkdirSync(path.dirname(wrong),{recursive:true})
  fs.writeFileSync(wrong,'stale input')
  assert.throws(()=>load(dir,dir,false),/Unexpected desktop input/)
  assert.equal(fs.readFileSync(wrong,'utf8'),'stale input')
  for(const pattern of [/spreadsheet\.worker-/,/preprocessingWorkflow\.worker-v1/,/assets\/index-/,/^updates\.cjs$/,/^updateRelease\.cjs$/]){
    assert.equal(Object.keys(inputs).filter(file=>pattern.test(file)).length,1)
  }
})
