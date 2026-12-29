'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const expected=require('./renderer-input.json')

// Never ship 1.3.2's UI or workers under the new version. Only accept the
// inspected build products. No source maps or arbitrary files are copied.
module.exports=function loadRenderer(src,dst,store){
  const root=process.env.EDUPROCESS_RENDERER
  if(!root||!path.isAbsolute(root))throw Error('Set EDUPROCESS_RENDERER to the rebuilt desktop output (see DESKTOP-AI.md)')
  const files=new Map()
  for(const [name,digest] of Object.entries(expected)){
    if(store&&!name.startsWith('dist/'))continue // StoreContext uses the original Store patch.
    const bytes=fs.readFileSync(path.join(root,name))
    if(createHash('sha256').update(bytes).digest('hex')!==digest)throw Error('Unexpected desktop input: '+name)
    files.set(name,bytes.toString('utf8'))
  }
  const obsolete=['DesktopLanding-CYAwYT2V.js','SequenceAnalysis-DCqE4qUZ.js','duckdbWorksheet--1JUhxLG.js',
    'index-Cc9od9kV.js','spreadsheet.worker-xTcLzY6q.js']
  for(const name of obsolete){
    const original=path.join(src,'dist/assets',name)
    const copy=path.join(dst,'dist/assets',name)
    if(fs.realpathSync(copy)===fs.realpathSync(original)||!fs.readFileSync(original).equals(fs.readFileSync(copy)))
      throw Error('Unexpected 1.3.2 staging copy: '+name)
  }
  for(const name of obsolete)fs.unlinkSync(path.join(dst,'dist/assets',name))
  return files
}
