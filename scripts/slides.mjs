#!/usr/bin/env node
import {spawnSync,execFile} from 'node:child_process'
import {existsSync} from 'node:fs'
import {appendFile,readFile,writeFile} from 'node:fs/promises'
import {basename,dirname,join,resolve} from 'node:path'
import {homedir} from 'node:os'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'
import {updateEngine,courseRepo,checkVacant,prepareCourse,publishCourse} from './github.mjs'

const own=dirname(fileURLToPath(import.meta.url))
const sibling=resolve(own,'../../suma-slide-engine')
const standard=join(homedir(),'Desktop','Claude','tools','suma-slide-engine')
const engine=resolve(process.env.SUMA_SLIDE_ENGINE||
 (existsSync(join(sibling,'bin/slides.mjs'))?sibling:standard))
const cli=join(engine,'bin/slides.mjs')
const help='SUMA Slide Workflow\n'+
 '  new <folder> --title "课程名" [--id slug] [--local-only [--offline]] [--no-open | --no-serve]\n'+
 '  serve <folder> [--review] [--offline] [--no-open]\n'+
 '  pick <folder> [--review] [--no-open]\n'+
 '  update | resume <folder> | check <folder> [--review] | build <folder> [--draft | --review]\n'+
 'new 默认更新引擎、创建独立私有仓库、上传封面并启动讲师台。serve 不创建仓库。'
function runEngine(...args){
 const r=spawnSync(process.execPath,[cli,...args],{stdio:'inherit'})
 if(r.error||r.status!==0)throw Error('共用引擎执行失败，请查看上方提示。')
}
async function prepareLauncher(dir,offline){
 const file=join(dir,'启动讲师台.command')
 const original=await readFile(file,'utf8')
 // When the workflow is not installed on another Mac, retain the engine launcher.
 const route=[
  'workflow="$HOME/.codex/skills/suma-slide-workflow/scripts/slides.mjs"',
  'if [[ ! -f "$workflow" ]]; then workflow=../../tools/suma-slide-workflow/scripts/slides.mjs; fi',
  'if [[ -f "$workflow" ]]; then',
  '  if ! command -v node >/dev/null && command -v fnm >/dev/null; then',
  '    exec fnm exec --using=22 node "$workflow" serve .',
  '  fi',
  '  exec node "$workflow" serve .',
  'fi'
 ].join('\n').replaceAll('serve .',offline?'serve . --offline':'serve .')
 const marker=original.indexOf('\nengine=')
 if(marker<0)throw Error('引擎启动器已改变，请检查启动入口。')
 await writeFile(file,original.slice(0,marker)+'\n'+route+original.slice(marker))
 await writeFile(join(dir,'assets','.gitkeep'),'',{flag:'wx'})
 const extra='*.key\n*.pem\n*.p12\n*.log\n*.mp3\n*.mp4\n*.mov\n*.vtt\n*.srt\n*.zip\n'
 // Media in assets is part of the course, so Git gets the exceptions again after these rules.
 const played='!/assets/*.mp4\n!/assets/*.webm\n!/assets/*.m4a\n!/assets/*.mp3\n'
 await Promise.all([appendFile(join(dir,'.gitignore'),extra+played),appendFile(join(dir,'.stignore'),extra)])
 await appendFile(join(dir,'README.md'),'\n通过 [SUMA Slide Workflow](https://github.com/qiwei95/suma-slide-workflow) 创建。已安装工作流程时，双击启动器会先核对共用引擎。备课中的改动保留在本机，确认后再同步课程源文件。\n')
}
async function launch(dir,options){
 const {compile}=await import(pathToFileURL(join(engine,'src/build.mjs')).href)
 const {serve}=await import(pathToFileURL(join(engine,'src/server.mjs')).href)
 const bundle=await compile(dir,options.review?'course.review.json':'course.json')
 console.log(bundle.course.id+' · '+bundle.slideCount+' slides · '+bundle.items.length+' steps')
 const server=await serve(bundle)
 const ready=()=>{
  const url='http://127.0.0.1:'+server.address().port+'/?prep'
  console.log('共用讲师台 '+url+'\n保留这个终端窗口，结束时按 Control + C。')
  if(options['no-open'])return
  if(process.platform==='darwin'){
   execFile('/usr/bin/open',['-g','-a','Google Chrome',url],err=>{
    if(err)console.warn('请用 Chrome 打开上面的本机网址。')
   })
  }
 }
 if(server.listening)ready()
 else server.once('listening',ready)
}
async function main(){
 const {values:v,positionals:[cmd,folder,...extra]}=parseArgs({allowPositionals:true,options:{
  title:{type:'string'},id:{type:'string'},help:{type:'boolean'},open:{type:'boolean'},
  'no-open':{type:'boolean'},'no-serve':{type:'boolean'},'local-only':{type:'boolean'},
  offline:{type:'boolean'},draft:{type:'boolean'},review:{type:'boolean'}
 }})
 if(v.help||!cmd){console.log(help);return}
 const flags={
  new:['title','id','open','no-open','no-serve','local-only','offline'],
  serve:['review','offline','no-open','open'],check:['review'],build:['review','draft'],pick:['review','no-open','open'],
  update:[],resume:['no-open','no-serve','open']
 }
 if(!Object.hasOwn(flags,cmd)||extra.length||Boolean(folder)===(cmd==='update')||
    Object.keys(v).some(k=>!flags[cmd].includes(k))||v.open&&(v['no-open']||v['no-serve'])||
    v.offline&&cmd==='new'&&!v['local-only'])throw Error(help)
 const dir=folder&&resolve(folder)
 if(cmd==='new'&&existsSync(dir))throw Error('本机已有这个目录。请核对原课后用 serve 续课，不会覆盖。')
 if(cmd==='new'&&(!v.title?.trim()||/[\r\n]/.test(v.title)))throw Error('请给新课一个单行标题。')
 const repo=cmd==='new'?courseRepo(v.id??basename(dir)):null
 if(!v.offline&&['new','update','serve','resume'].includes(cmd)){
  await updateEngine(engine,{allowCached:cmd==='serve'})
 }
 if(!existsSync(cli))throw Error('未找到共用引擎，请联网运行 update 或指定 SUMA_SLIDE_ENGINE。')
 if(cmd==='update')return
 if(['check','build'].includes(cmd))return runEngine(...process.argv.slice(2))
 if(cmd==='pick')return runEngine('pick',dir,...(v.review?['--review']:[]),...(v['no-open']?[]:['--open']))
 if(cmd==='new'){
  const id=v.id??basename(dir)
  if(!v['local-only'])checkVacant(repo)
  runEngine('new',dir,'--title',v.title,'--id',id)
  await prepareLauncher(dir,v.offline)
  console.log('下次双击 '+join(dir,'启动讲师台.command')+'\n每页的写法 '+join(engine,'FORMAT.md'))
  runEngine('check',dir)
  if(v['local-only'])console.log('仅本机课程，未创建 GitHub 仓库。')
 }
 if(cmd==='resume'||(cmd==='new'&&!v['local-only'])){
  try{
   if(cmd==='new')await prepareCourse(dir,repo)
   await publishCourse(dir)
  }
  catch(e){throw Error(e.message+'\n初次备份未确认完成。请保留目录。若已生成初始备份记录，核对后用 resume 重试。')}
 }
 if(!v['no-serve'])await launch(dir,v)
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
