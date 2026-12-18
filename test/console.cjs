// Run from the workflow repo on macOS. Intercept the app launch, then follow
// the actual generated URL in headless Chrome. No real accounts or notes changed.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const fs=require('node:fs')
const path=require('node:path')
const {tmpdir}=require('node:os')
const {once}=require('node:events')
const {setTimeout:delay}=require('node:timers/promises')
const skill=process.env.SUMA_TEST_WORKFLOW||path.resolve(__dirname,'../scripts/slides.mjs')
const base=fs.mkdtempSync(path.join(tmpdir(),'suma-console-'))
const demo=path.join(base,'practice-slides')
const preload=path.join(base,'capture.cjs')
fs.writeFileSync(preload,[
 "const child=require('node:child_process'),orig=child.execFile",
 "child.execFile=(bin,args,cb)=>{",
 " if(bin!=='/usr/bin/open')return orig(bin,args,cb)",
 " require('fs').writeFileSync(process.env.CAPTURE,JSON.stringify(args))",
 " cb(null)",
 "}",
 "require('node:module').syncBuiltinESMExports()"
].join('\n'))
async function exercise(browser,name,args,pages,steps){
 const file=path.join(base,name+'.json')
 const child=spawn(process.execPath,['--require',preload,skill,...args],{env:{...process.env,CAPTURE:file}})
 let output=''
 for(const input of [child.stdout,child.stderr])input.on('data',b=>output+=b)
 const stop=once(child,'exit')
 const context=await browser.newContext()
 let writes=0
 await context.route('**/notes',r=>{writes++;return r.abort()})
 try{
  for(let n=0;n<600&&!fs.existsSync(file)&&child.exitCode===null;n++)await delay(100)
  assert(fs.existsSync(file),output)
  const [flag,app,chrome,url]=JSON.parse(fs.readFileSync(file))
  assert.deepEqual([flag,app,chrome],['-g','-a','Google Chrome'])
  assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/\?prep$/)
  const p=await context.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(9500)
  await p.goto(url)
  await p.locator('#prep[aria-pressed=true]').waitFor()
  const info=await p.evaluate(()=>{
   const slides=JSON.parse(document.querySelector('#course').textContent)
   return [slides.length,slides.reduce((total,s)=>total+s.parts.length,0)]
  })
  assert.deepEqual(info,[pages,steps])
  await p.frameLocator('#deck').locator('main[data-position="0"]').waitFor()
  assert(await p.locator('#draw3').isVisible())
  assert(await p.locator('#history3').isVisible())
  await p.locator('#voiceBtn3').click()
  assert(await p.locator('#record3').isEnabled())
  assert(await p.locator('#rewrite3').isEnabled())
  assert.equal(writes,0)
  assert.deepEqual(errors,[])
  console.log(name,pages,steps,'shared prep view, controls and launch target OK, zero writes')
 }finally{
  if(child.exitCode===null)child.kill()
  await stop
  await context.close()
 }
}
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
  await exercise(browser,'new',['new',demo,'--title','客户跟进','--local-only','--offline'],1,1)
  assert(!fs.existsSync(path.join(demo,'.git')))
  await exercise(browser,'resume-local',['serve',demo,'--offline'],1,1)
  if(process.argv[2])await exercise(browser,'OpenAI-Ads',['serve',path.resolve(process.argv[2])],23,123)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
