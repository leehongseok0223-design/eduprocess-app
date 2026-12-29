'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
test('missing Homebrew has readable Korean instructions in the install handler',()=>{
  const source=fs.readFileSync(path.join(__dirname,'build.cjs'),'utf8')
  const text=source.match(/result==="no-brew"\?r\("([^"]+)"/)?.[1]
  assert.equal(text,'Homebrew를 설치한 뒤 다시 시도하세요.')
})
