// Tests use real Git over file:// only. gh is a local stub and never contacts GitHub.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {symlinkSync,mkdtempSync,writeFileSync,readFileSync,existsSync,mkdirSync,appendFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const base=fileURLToPath(new URL('..',import.meta.url))
const skill=process.env.SUMA_TEST_WORKFLOW||join(base,'scripts/slides.mjs')
const upstream=process.env.SUMA_SLIDE_ENGINE||resolve(base,'../suma-slide-engine')
const root=mkdtempSync(join(tmpdir(),'suma-workflow-'))
const source=join(root,'upstream')
const engine=join(root,'engine')
const courses=join(root,'courses')
const fake=join(root,'commands')
mkdirSync(fake)
symlinkSync(process.execPath,join(fake,"node"))
mkdirSync(courses)
const cfg=join(root,'gitconfig')
const env={
 PATH:fake+':/bin:/usr/bin',HOME:root,TMPDIR:root,LANG:'en_US.UTF-8',
 GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:cfg,GIT_ALLOW_PROTOCOL:'file',GIT_TERMINAL_PROMPT:'0',
 SUMA_SLIDE_ENGINE:engine,MOCK_ROOT:root,REAL_GIT:spawnSync('which',['git'],{encoding:'utf8'}).stdout.trim()
}
writeFileSync(cfg,'[user]\n name = Classroom Test\n email = test@example.invalid\n'+
 '[url "file://'+source+'"]\n insteadOf = https://github.com/qiwei95/suma-slide-engine.git\n')
const program=(name,body)=>writeFileSync(join(fake,name),'#!/usr/bin/env node\n'+body,{mode:0o755})
program('git',String.raw`
const {spawnSync}=require('child_process')
let args=process.argv.slice(2)
if(args[0]==='push'&&process.env.FAIL_PUSH||args[0]==='commit'&&process.env.FAIL_COMMIT)process.exit(1)
if(['ls-remote','push'].includes(args[0])){
 const key='url.file://'+process.env.MOCK_ROOT+'/repos/.insteadOf=https://github.com/qiwei95/'
 args=['-c',key,...args]
}
const r=spawnSync(process.env.REAL_GIT,args,{stdio:'inherit'})
process.exit(r.status??1)
`)
program('gh',String.raw`
const {existsSync,appendFileSync}=require('fs')
const {execFileSync}=require('child_process')
const assert=require('assert/strict')
const args=process.argv.slice(2),env=process.env,dir=env.MOCK_ROOT
assert.deepEqual(args.slice(0,3),['api','--hostname','github.com'])
const route=args[3]
appendFileSync(dir+'/calls',route+'\n')
if(route==='user'){
 console.log(JSON.stringify({login:env.ACCOUNT||'qiwei95'}))
 process.exit(0)
}
const create=route==='user/repos'
const name=create?args.find(a=>a.startsWith('name=')).slice(5):route.split('/')[2]
const path=dir+'/repos/'+name+'.git'
if(create){
 assert.equal(args[args.indexOf('--method')+1],'POST')
 assert(args.includes('private=true')&&args.includes('auto_init=false'))
 assert(!existsSync(path))
 execFileSync(env.REAL_GIT,['init','-q','--bare','--initial-branch=main',path])
}else if(!existsSync(path)){
 console.error('gh: Not Found (HTTP 404)')
 process.exit(1)
}
console.log(JSON.stringify({id:env.OTHER_ID&&!create?222:111,full_name:'qiwei95/'+name,
 private:!env.PUBLIC,visibility:env.PUBLIC?'public':'private'}))
`)
function run(file,args,{cwd=root,extra={},fails=false}={}){
 const result=spawnSync(file,args,{cwd,env:{...env,...extra},encoding:'utf8',timeout:30000})
 if(result.error)throw result.error
 const text=(result.stdout+result.stderr).trim()
 if(fails)assert.notEqual(result.status,0,text)
 else assert.equal(result.status,0,text)
 return text
}
const git=(cwd,...args)=>run(env.REAL_GIT,args,{cwd})
const cli=(args,opts)=>run(process.execPath,[skill,...args],opts)
const folder=name=>join(courses,name)
const remote=name=>join(root,'repos',name+'.git')
const make=(name,opts)=>cli(['new',folder(name),'--title','广告工作坊','--no-serve'],opts)
const failed=extra=>({extra,fails:true})
const calls=()=>readFileSync(join(root,'calls'),'utf8').split('\n').filter(r=>r==='user/repos').length
assert.equal(run('which',['gh']),join(fake,'gh'))
assert.equal(run('which',['git']),join(fake,'git'))
git(root,'clone','--quiet','--no-local','--branch','main',upstream,source)

test('new course, startup, collisions and recovery',async t=>{
 await t.test('first launch installs one engine, then safely fast-forwards',()=>{
  cli(['update'])
  assert.equal(git(source,'rev-parse','HEAD'),git(engine,'rev-parse','HEAD'))
  appendFileSync(join(source,'README.md'),'\nTest upstream change\n')
  git(source,'commit','-am','Update the test engine')
  make('follow-up')
  assert.equal(git(source,'rev-parse','HEAD'),git(engine,'rev-parse','HEAD'))
 })
 await t.test('private initial repository matches main, excludes drafts and contains a launcher',()=>{
  const dir=folder('follow-up'),repo=remote('follow-up-slides')
  assert.equal(git(dir,'rev-parse','HEAD'),git(repo,'rev-parse','main'))
  assert.equal(git(repo,'ls-tree','-r','--name-only','main').split('\n').length,7)
  assert.equal(JSON.parse(git(repo,'show','main:course.json')).slides.length,1)
  for(const f of ['.env','课程工作稿/a.json','local.mp4','raw.wav','file.pem','course.review.json','dist/index.html'])git(dir,'check-ignore',f)
  run('zsh',['-n',join(dir,'启动讲师台.command')])
  assert.match(readFileSync(join(dir,'启动讲师台.command'),'utf8'),/workflow" serve \./)
  cli(['check',dir])
  cli(['build',dir])
  assert.ok(existsSync(join(dir,'dist','lecturer','index.html')))
  // Media the course plays is backed up. Recordings outside assets stay on this Mac.
  run(env.REAL_GIT,['check-ignore','assets/clip.mp4'],{cwd:dir,fails:true})
  run(env.REAL_GIT,['check-ignore','assets/voice.m4a'],{cwd:dir,fails:true})
  assert.match(cli(['pick',dir,'--no-open']),/选稿页 /)
  assert.ok(existsSync(join(dir,'dist','pick','index.html')))
  assert.equal(calls(),1)
 })
 await t.test('no overwrite on local or remote name collision, no wrong account',()=>{
  assert.match(make('follow-up',failed()),/本机已有/)
  assert.match(make('follow-up-slides',failed()),/GitHub 上已有/)
  assert.match(make('other',failed({ACCOUNT:'different'})),/账号/)
  assert.equal(calls(),1)
  assert.ok(!existsSync(folder('other'))&&!existsSync(folder('follow-up-slides')))
 })
 await t.test('refuse public or mismatched repository before upload',()=>{
  assert.match(make('wrong',failed({PUBLIC:'yes'})),/私有状态/)
  assert.equal(git(remote('wrong-slides'),'branch','--list'),'')
  assert.match(make('renamed',failed({OTHER_ID:'yes'})),/私有状态/)
  assert.equal(git(remote('renamed-slides'),'branch','--list'),'')
 })
 await t.test('recover interrupted initial commit from the exact staged tree',()=>{
  assert.match(make('retry-commit',failed({FAIL_COMMIT:'yes'})),/resume/)
  const dir=folder('retry-commit')
  const n=calls()
  cli(['resume',dir,'--no-serve'])
  assert.equal(calls(),n+1)
  assert.equal(git(dir,'rev-parse','HEAD'),git(remote('retry-commit-slides'),'rev-parse','main'))
 })
 await t.test('retry interrupted initial push, never retry completed setup',()=>{
  assert.match(make('retry-slides',failed({FAIL_PUSH:'yes'})),/resume/)
  const n=calls(),dir=folder('retry-slides')
  writeFileSync(join(dir,'private.m4a'),'never send')
  const retry=['resume',dir,'--no-serve']
  cli(retry)
  assert.equal(git(dir,'rev-parse','HEAD'),git(remote('retry-slides'),'rev-parse','main'))
  assert.match(cli(retry,failed()),/完成/)
  assert.equal(calls(),n)
 })
 await t.test('local only and review builds never publish',()=>{
  const n=calls(),dir=folder('local')
  cli(['new',dir,'--title','本机','--offline','--local-only','--no-serve'])
  assert.ok(!existsSync(join(dir,'.git')))
  assert.match(readFileSync(join(dir,'启动讲师台.command'),'utf8'),/serve \. --offline/)
  writeFileSync(join(dir,'course.review.json'),readFileSync(join(dir,'course.json')))
  cli(['build',dir,'--review'])
  assert.ok(existsSync(join(dir,'review-dist','index.html')))
  assert.equal(calls(),n)
 })
 await t.test('preserve uncommitted and divergent engine work',()=>{
  const doc=join(engine,'README.md')
  appendFileSync(doc,'keep this')
  assert.match(cli(['update'],failed()),/未提交/)
  assert.ok(readFileSync(doc,'utf8').endsWith('keep this'))
  git(engine,'commit','-am','Independent engine work')
  const sha=git(engine,'rev-parse','HEAD')
  assert.match(cli(['update'],failed()),/独立提交/)
  assert.equal(git(engine,'rev-parse','HEAD'),sha)
 })
})
