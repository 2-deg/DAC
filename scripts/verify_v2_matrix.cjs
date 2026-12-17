const { chromium } = require('playwright')
const { mkdirSync, writeFileSync } = require('node:fs')
const curriculum = require('../web/src/data/curriculum.json')
const widths = process.env.V2_WIDTHS ? process.env.V2_WIDTHS.split(',').map(Number) : [320,360,375,390,412,768,1024,1440,1920]
const themes = process.env.V2_THEMES ? process.env.V2_THEMES.split(',') : ['light','dark','sepia']
const routes = ['/', '/curriculum','/workplace','/assessments','/portfolio','/dashboard','/stories','/reference','/concept','/concept/a','/concept/b','/concept/c','/concept/unified', ...['math-stats','spreadsheet','sql','python','cleaning-eda','viz-bi'].map(tab=>`/studios?tab=${tab}`), ...curriculum.lessons.map(l=>`/lesson/${l.lesson_id}`)]
const base = process.env.V2_BASE_URL || 'http://localhost:4173'
async function main(){
 const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH })
 const artifactDir = process.env.V2_MATRIX_SCREENSHOTS
 if (artifactDir) mkdirSync(artifactDir, {recursive:true})
 const visits = []
 const failures = [], queue = themes.flatMap(theme=>widths.map(width=>({theme,width})))
 let checked = 0
 const report = () => writeFileSync(process.env.V2_MATRIX_REPORT||'v2-matrix-report.json',JSON.stringify({checked,expected:routes.length*widths.length*themes.length,passed:visits.filter(v=>v.status==='passed').length,failed:visits.filter(v=>v.status==='failed').length,skipped:routes.length*widths.length*themes.length-checked,visits,failures},null,2))
 try {
  await Promise.all(Array.from({length:5},async()=>{
   for(let spec;(spec=queue.shift());){
    const page=await browser.newPage({viewport:{width:spec.width,height:900},reducedMotion:'reduce'})
    await page.addInitScript(theme=>localStorage.setItem('dau_theme',theme),spec.theme)
    let route
    let currentFailures = []
    const fail=message=>currentFailures.push(message)
    page.on('pageerror',e=>fail(e.message))
    page.on('console',msg=>{if(msg.type()==='error')fail(msg.text())})
    page.on('response',r=>{if(r.status()>=400)fail(`${r.status()} ${r.url()}`)})
    for(route of routes){
     currentFailures = []
     try{
      const response=await page.goto(base+route,{waitUntil:'load',timeout:15000})
      if(response?.status()!==200)fail(`Document status ${response?.status()}`)
      await page.locator('main h1').first().waitFor({timeout:5000})
      if(route.startsWith('/lesson/'))await page.locator('.lesson-exhibit').waitFor({timeout:5000})
      if(route.endsWith('tab=sql'))await page.getByText(/SQLite-Wasm Ready/).waitFor({timeout:5000})
      const layout=await page.evaluate(()=>({width:document.documentElement.scrollWidth,actual:innerWidth,theme:document.documentElement.classList.contains('dark')?'dark':document.documentElement.classList.contains('sepia')?'sepia':'light',broken:[...document.images].filter(im=>im.complete&&!im.naturalWidth).map(im=>im.src)}))
      if(layout.width>layout.actual+1)fail(`Horizontal overflow: ${layout.width}px`)
      if(layout.theme!==spec.theme)fail(`Wrong theme: ${layout.theme}`)
      for(const url of layout.broken)fail(`Broken image: ${url}`)
     }catch(e){fail(e.message.split('\n')[0])}
     const visit = {...spec,route,status:currentFailures.length?'failed':'passed'}
     if (currentFailures.length) {
      failures.push({...spec,route,messages:currentFailures.slice()})
      if (artifactDir) {
       const slug = route.replace(/[^a-z0-9]+/gi,'_') || 'home'
       const screenshot = `${artifactDir}/${spec.theme}-${spec.width}-${slug}.jpg`
       try { await page.screenshot({path:screenshot,quality:65,timeout:5000}); visit.screenshot=screenshot } catch {}
      }
     }
     visits.push(visit)
     checked++
    }
    await page.close()
    report()
    console.log(`${spec.theme} ${spec.width}: ${routes.length} routes visited`)
   }
  }))
 }finally{await browser.close();report()}
 if(failures.length)process.exitCode=1
}
main().catch(e=>{console.error(e);process.exitCode=1})
