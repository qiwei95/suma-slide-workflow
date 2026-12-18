// All GitHub writes are confined to a freshly created, verified private course.
import {spawnSync} from 'node:child_process'
import {existsSync,realpathSync} from 'node:fs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {dirname,join} from 'node:path'

const owner='qiwei95'
const engineRepo=owner+'/suma-slide-engine'
const remote=repo=>'https://github.com/'+repo+'.git'
const env={...process.env,GIT_TERMINAL_PROMPT:'0',GH_PROMPT_DISABLED:'1',GH_HOST:'github.com'}
function run(file,args,cwd){
 const r=spawnSync(file,args,{cwd,env,encoding:'utf8',timeout:90000,stdio:['ignore','pipe','pipe']})
 if(r.error)throw Error(file+' 无法执行。请检查是否已安装，或稍后再试。')
 if(r.status!==0){
  const err=Error((r.stderr||file+' 操作失败').trim().replace(/https:\/\/[^/\s]+@/g,'https://').slice(-500))
  err.status=r.status
  throw err
 }
 return r.stdout.trim()
}
const git=(cwd,...args)=>run('git',args,cwd)
const api=(route,...args)=>JSON.parse(run('gh',['api','--hostname','github.com',route,...args]))
const assert=(test,message)=>{if(!test)throw Error(message)}
const rootIs=dir=>realpathSync(git(dir,'rev-parse','--show-toplevel'))===realpathSync(dir)
export async function updateEngine(dir,{allowCached=false}={}){
 const url=remote(engineRepo)
 if(!existsSync(dir)){
  await mkdir(dirname(dir),{recursive:true})
  git(dirname(dir),'clone','--single-branch','--branch','main','--',url,dir)
 }
 assert(rootIs(dir),'引擎目录没有独立的 Git 仓库。')
 const origin=git(dir,'config','--local','--get','remote.origin.url')
 assert([url,url.slice(0,-4),'git@github.com:'+engineRepo+'.git'].includes(origin),'引擎地址与 SUMA 仓库不符，未更新。')
 assert(git(dir,'branch','--show-current')==='main','引擎当前分支不是 main，未切换分支。')
 assert(!git(dir,'status','--porcelain'),'本机引擎有未提交的修改，已保留，请先核对。')
 try{
  git(dir,'fetch','--no-tags','origin','refs/heads/main:refs/remotes/origin/main')
 }catch(e){
  if(!allowCached||!existsSync(join(dir,'bin/slides.mjs')))throw e
  console.warn('暂时无法核对 GitHub，使用本机 Engine '+git(dir,'rev-parse','--short','HEAD')+'。')
  return
 }
 const sha=git(dir,'rev-parse','refs/remotes/origin/main')
 if(git(dir,'rev-parse','HEAD')!==sha){
  try{git(dir,'merge-base','--is-ancestor','HEAD',sha)}
  catch{throw Error('本机引擎有独立提交，未覆盖。')}
  git(dir,'merge','--ff-only','--no-autostash',sha)
 }
 assert(git(dir,'rev-parse','HEAD')===sha,'引擎更新未完成。')
 console.log('SUMA Slide Engine · main '+sha.slice(0,9))
}

export function courseRepo(id){
 assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)&&id.length<=80,'课程 ID 请用小写英文、数字及连字符。')
 return owner+'/'+(id.endsWith('-slides')?id:id+'-slides')
}
function account(){
 assert(api('user').login===owner,'目前 GitHub 账号不是 '+owner+'，已停止建库。')
}
function lookup(repo){
 try{return api('repos/'+repo)}
 catch(e){if(/\(HTTP 404\)/.test(e.message))return null;throw e}
}
export function checkVacant(repo){
 account()
 assert(!lookup(repo),'GitHub 上已有 '+repo+'。请核对原课，未创建或修改仓库。')
}
function requirePrivate(result,repo,id){
 assert(result?.full_name===repo&&result.private===true&&result.visibility==='private'&&
        Number.isSafeInteger(id)&&result.id===id,'未核实目标仓库的名称、身份和私有状态，已停止上传。')
}
const initialFiles=['course.json','README.md','VERIFY.md','启动讲师台.command','.gitignore','.stignore','assets/.gitkeep']
const pending=dir=>join(dir,'.git','suma-init.json')
export async function prepareCourse(dir,repo){
 git(dir,'init','--initial-branch=main')
 assert(rootIs(dir),'新课未建立独立仓库，已停止。')
 git(dir,'add','--',...initialFiles)
 const tree=git(dir,'write-tree')
 await writeFile(pending(dir),JSON.stringify({repo,tree}),{flag:'wx',mode:0o600})
}
export async function publishCourse(dir){
 const state=JSON.parse(await readFile(pending(dir),'utf8'))
 const {id}=JSON.parse(await readFile(join(dir,'course.json'),'utf8'))
 const repo=courseRepo(id)
 assert(!state.done&&state.repo===repo&&rootIs(dir)&&git(dir,'branch','--show-current')==='main',
        '初次备份已完成或课程版本已改变，请核对课程仓库。')
 if(!state.commit){
  assert(git(dir,'write-tree')===state.tree&&!git(dir,'branch','--list'),'暂存的初始文件有变化，请核对。')
  git(dir,'commit','-m','Create independent SUMA classroom')
  state.commit=git(dir,'rev-parse','HEAD')
  await writeFile(pending(dir),JSON.stringify(state))
 }
 const {commit}=state
 assert(git(dir,'rev-parse','HEAD')===commit&&git(dir,'rev-parse','HEAD^{tree}')===state.tree,
        '初始提交已改变，请核对。')
 const tracked=git(dir,'-c','core.quotepath=false','ls-tree','-r','--name-only',commit).split('\n')
 assert(tracked.sort().join('\n')===[...initialFiles].sort().join('\n')&&
        git(dir,'rev-list','--count',commit)==='1','课程初始文件有变化，已停止上传。')
 const url=remote(repo)
 const remotes=git(dir,'remote')
 assert(!remotes||(remotes==='origin'&&git(dir,'config','--local','--get','remote.origin.url')===url),'已有其他远端，未更改。')
 account()
 if(!state.repoId){
  const created=api('user/repos','--method','POST','-f','name='+repo.split('/')[1],'-F','private=true','-F','auto_init=false')
  requirePrivate(created,repo,created.id)
  state.repoId=created.id
  await writeFile(pending(dir),JSON.stringify(state))
 }
 requirePrivate(lookup(repo),repo,state.repoId)
 if(!remotes)git(dir,'remote','add','origin',url)
 assert(git(dir,'remote','get-url','--push','--all','origin')===url,'上传地址异常，未上传。')
 const heads=()=>git(dir,'ls-remote','--heads','origin')
 const current=heads()
 if(!current)git(dir,'push','-u','origin','refs/heads/main:refs/heads/main')
 assert(heads()===commit+'\trefs/heads/main','远端内容与本机初始版本不一致，未覆盖。')
 requirePrivate(lookup(repo),repo,state.repoId)
 await writeFile(pending(dir),JSON.stringify({...state,done:true}))
 console.log('已核对私有课程 https://github.com/'+repo+' · main '+commit.slice(0,9))
}
