'use strict'
const path = require('node:path')
const fs = require('node:fs/promises')
const {execFile} = require('node:child_process')
const ids = new Map([['codex','OpenAI.Codex'],['claude','Anthropic.ClaudeCode']])

function candidates(tool, original, local = process.env.LOCALAPPDATA) {
  if (!ids.has(tool) || !local) return original
  const root = path.join(local,'Microsoft','WinGet','Packages',
    ids.get(tool)+'_Microsoft.Winget.Source_8wekyb3d8bbwe')
  const extra = [path.join(root, tool+'.exe'),path.join(root,'bin',tool+'.exe')]
  if (tool === 'codex') {
    extra.push(path.join(root,'codex-x86_64-pc-windows-msvc.exe'))
    for (const file of original) {
      if (file.endsWith('\\codex\\codex.exe')) extra.push(path.join(path.dirname(file),'..','bin','codex.exe'))
    }
  }
  return [...new Set([...original,...extra])]
}

// Keep the host's restricted environment and feature checks for every candidate.
async function resolveClient(tool, original, run, required, stat = fs.stat) {
  const results = await Promise.all(candidates(tool,original).map(async file=>{
    try {
      if (!(await stat(file)).isFile()) return
    } catch (err) {
      if (err.code === "ENOENT" || err.code === "ENOTDIR") return
      throw err
    }
    try {
      const result = await run(file,['--version'])
      const version = result.out.match(/\b\d+\.\d+\.\d+\b/)?.[0]
      if (result.code || !version) return {file,version:'0',ok:false}
      const help = await run(file,tool==='codex'?['exec','--help']:['--help'])
      return {file,version,ok:!help.code && required.every(flag=>help.out.includes(flag))}
    } catch { return {file,version:"0",ok:false} }
  }))
  return results.filter(Boolean).sort((a,b)=>Number(b.ok)-Number(a.ok) ||
    b.version.localeCompare(a.version,'en',{numeric:true}))[0]?.file
}

function installer(exec = execFile) {
  let busy = false
  return async tool=>{
    if (busy || !ids.has(tool)) return 'blocked'
    busy = true
    try {
      const winget = path.join(process.env.LOCALAPPDATA,'Microsoft','WindowsApps','winget.exe')
      // WinGet install also upgrades an existing package.
      return await new Promise(resolve=>exec(winget,[
        'install','--id',ids.get(tool),'--exact','--source','winget','--silent',
        '--disable-interactivity','--accept-source-agreements'
      ],{windowsHide:true,shell:false,timeout:300000,maxBuffer:4*1024*1024},
      err=>resolve(!err?'done':err.code==='ENOENT'?'no-winget':'failed')))
    } finally { busy = false }
  }
}
module.exports = {candidates,resolveClient,installer}
