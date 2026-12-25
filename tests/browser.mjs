import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { generate, css } from '../skills/cadence-ui/scripts/tokens.mts'
import { checkCanvas } from '../skills/cadence-ui/scripts/canvas.mts'
import { testPublic } from './public.mjs'
import {budget, search, select} from '../skills/cadence-ui/scripts/context.mts'
import '../tools/preview.mjs'

const {chromium} = createRequire(import.meta.url)('playwright')
const profiles = JSON.parse(readFileSync(new URL('../skills/cadence-ui/assets/directions.json',import.meta.url),'utf8'))
const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined})
const problems=[]
try {
  await testPublic(browser)
  const shell=await browser.newPage({offline:true})
  await shell.setContent('<body style="background:#181818"><iframe></iframe>')
  const frame=shell.frames()[1]
  const markup='<h1 style="color:#1b2137">Search results</h1><p style="color:#626c80">Buyer questions</p>'
  await frame.setContent(markup)
  assert.match(await checkCanvas(frame),/Search results.*transparent canvas on #181818/)
  await frame.setContent('<style>html,body{background:white;color:#1b2137}</style>'+markup)
  assert.equal(await checkCanvas(frame),'')
  await frame.setContent('<p style="color:white">White on a clear canvas</p>')
  assert.match(await checkCanvas(frame),/transparent canvas on #ffffff/)
  await frame.setContent('<p style="color:#111;background:linear-gradient(red,black)">Inspect the artwork</p>')
  assert.match(await checkCanvas(frame),/manual review/)
  await shell.close()
  for(const width of [320,768,1024,1440]) {
    const page=await browser.newPage({viewport:{width,height:850}, reducedMotion:'reduce',offline:true})
    page.setDefaultTimeout(4000)
    page.on('pageerror',err=>problems.push(err.message))
    page.on('request',req=>{if(/^https?:/.test(req.url()))problems.push(req.url())})
    const fits=async view=>{
      const sizes=await view.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth])
      assert.ok(sizes[0]<=sizes[1], 'Overflow at '+width+'px '+view.url()+' '+sizes)
    }
    await page.goto(new URL('../.review/Cadence-UI.html',import.meta.url).href)
    await fits(page)
    assert.ok(await page.locator('#profile').isVisible(), 'Theme lab should open first')
    for (const d of profiles) {
      await page.locator('#profile').selectOption(d.id)
      assert.equal(await page.locator('.pair').count(),19)
      await fits(page)
    }
    await page.locator('#profile').selectOption('ledger')
    await page.locator('#hex').fill('oops')
    assert.ok(await page.locator('#exportCSS').isDisabled())
    await page.locator('#hex').fill('#FCE038')
    const expected=generate(profiles.find(d=>d.id==='ledger'),'#FCE038')
    for(const format of ['CSS','JSON']) {
      const wait=page.waitForEvent('download')
      await page.locator('#export'+format).click()
      const download=await wait
      const output=readFileSync(await download.path(),'utf8')
      if(format==='CSS')assert.equal(output,css(expected))
      else assert.deepEqual(JSON.parse(output),expected)
    }
    await page.locator('[data-view="context"]').click()
    await page.locator('#query').fill('dashboard typography')
    await page.locator('#results').getByText(/Dashboard or procurement/).first().waitFor()
    assert.match(await page.locator('#results').innerText(),/Choose type by what it must do/)
    assert.equal(await page.locator('#results table tbody tr').count(),10)
    await fits(page)
    for(const button of await page.locator('button[data-query]').all()){
      const query=await button.getAttribute('data-query')
      const expected=select(search(query),budget.references)
      await button.click()
      assert.deepEqual(await page.locator('#results .path').allTextContents(),expected.map(c=>c.id))
      assert.ok(expected.length>0 && expected.length<=3)
      await fits(page)
    }
    await page.locator('[data-query="embedded contrast"]').click()
    assert.match(await page.locator('#results').innerText(),/checkCanvas/)
    await page.locator('#limit').focus()
    await page.keyboard.press('Home')
    assert.equal(await page.locator('#results article').count(),0)
    await page.keyboard.press('End')
    assert.equal(await page.locator('#results article').count(),1)
    await page.locator('[data-view="source"]').click()
    await page.locator('#file').selectOption('skills/cadence-ui/SKILL.md')
    assert.equal(await page.locator('#code').textContent(),readFileSync(new URL('../skills/cadence-ui/SKILL.md',import.meta.url),'utf8').replaceAll('\r\n','\n'))
    await fits(page)
    console.log('PASS '+width+'px - themes, exports, context and source')
    await page.close()
  }
  assert.deepEqual(problems,[])
} finally { await browser.close() }
