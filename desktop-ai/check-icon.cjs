'use strict'
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const icon=fs.readFileSync(path.join(__dirname,'icons','Eduprocess.ico'))

function checkWindowsIcon(file){
  const exe=fs.readFileSync(file)
  // Check all ten PNG sizes embedded in both the installer and application.
  assert.equal(icon.readUInt16LE(4),10)
  for(let pos=6;pos<166;pos+=16){
    const offset=icon.readUInt32LE(pos+12)
    const length=icon.readUInt32LE(pos+8)
    const size=icon[pos]||256
    const png=icon.subarray(offset,offset+length)
    assert.equal(png.length,length)
    assert.equal(png.readUInt32BE(16),size)
    assert.ok(exe.includes(png),file+' is missing the Eduprocess '+size+'px icon')
  }
}
if(require.main===module){
  assert.ok(process.argv.length>2)
  for(const file of process.argv.slice(2))checkWindowsIcon(file)
}
module.exports=checkWindowsIcon
