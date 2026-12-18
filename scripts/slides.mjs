#!/usr/bin/env node
// Resolve the installed engine at run time. Never vendor an instructor app into the skill.
import {existsSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {homedir} from 'node:os'
import {fileURLToPath,pathToFileURL} from 'node:url'
const own=dirname(fileURLToPath(import.meta.url))
const locations=[
  process.env.SUMA_SLIDE_ENGINE,
  resolve(own,'../../suma-slide-engine'),
  join(homedir(),'Desktop','Claude','tools','suma-slide-engine')
].filter(Boolean)
const file=locations.map(d=>resolve(d,'bin/slides.mjs')).find(existsSync)
if(!file){
 console.error('找不到 SUMA Slide Engine。请安装私有仓库 qiwei95/suma-slide-engine，或把 SUMA_SLIDE_ENGINE 设为可信引擎的根目录。')
 process.exitCode=1
}else await import(pathToFileURL(file).href)
