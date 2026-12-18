// Run with Playwright available to Node. Arguments are labelled local preview origins.
const { chromium } = require('playwright')
const { writeFileSync } = require('node:fs')
const candidates = [
  ['RC4', process.env.RC4_URL || 'http://localhost:4184'],
  ['approved C17', process.env.APPROVED_C17_URL || 'http://localhost:4191'],
  ['V3.1', process.env.V31_URL || 'http://localhost:4190'],
]
;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const records = []
  try {
    for (let round = 0; round < 6; round++) {
      for (let offset = 0; offset < candidates.length; offset++) {
        const [candidate, url] = candidates[(offset + round) % candidates.length]
        const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
        const cdp = await page.context().newCDPSession(page)
        await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
        await page.addInitScript(()=>{
          window.stats = {lcp:0,cls:0,blocking:0}
          for (const [type, collect] of [
            ['largest-contentful-paint', e=>window.stats.lcp=e.startTime],
            ['layout-shift', e=>{if(!e.hadRecentInput)window.stats.cls+=e.value}],
            ['longtask', e=>window.stats.blocking+=Math.max(0,e.duration-50)],
          ]) new PerformanceObserver(list=>list.getEntries().forEach(collect)).observe({type,buffered:true})
        })
        await page.goto(`${url}/lesson/M04-C17-L17`)
        await page.locator('main h1').first().waitFor()
        await page.waitForTimeout(1600)
        records.push({candidate,round,...await page.evaluate(()=>{
          const resources = performance.getEntriesByType('resource')
          return {...window.stats,requests:resources.length,jsBytes:resources.filter(r=>new URL(r.name).pathname.endsWith('.js')).reduce((n,r)=>n+r.encodedBodySize,0)}
        })})
        await page.close()
      }
    }
  } finally {
    await browser.close()
    writeFileSync(process.argv[2] || 'c17-performance.json', JSON.stringify(records,null,2)+'\n')
  }
})().catch(e=>{console.error(e);process.exitCode=1})
