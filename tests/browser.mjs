import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { generate, css } from '../skills/cadence-ui/scripts/tokens.mts'
import '../tools/preview.mjs'

const {chromium} = createRequire(import.meta.url)('playwright')
const profiles = JSON.parse(readFileSync(new URL('../skills/cadence-ui/assets/directions.json',import.meta.url),'utf8'))
const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined})
const problems=[]
try {
  for(const width of [320,768,1024,1440]) {
    const page=await browser.newPage({viewport:{width,height:850}, reducedMotion:'reduce',offline:true})
    page.setDefaultTimeout(4000)
    page.on('pageerror',err=>problems.push(err.message))
    page.on('request',req=>{if(/^https?:/.test(req.url()))problems.push(req.url())})
    const fits=async view=>{
      const sizes=await view.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth])
      assert.ok(sizes[0]<=sizes[1], 'Overflow at '+width+'px '+view.url()+' '+sizes)
    }
    const visit=async file=>page.goto(new URL('../'+file,import.meta.url).href)
    await visit('examples/fieldwork.html')
    await fits(page)
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(()=>document.activeElement.id),'saved')
    await page.keyboard.press('Enter')
    await page.getByText('See all sessions').click()
    await page.locator('[data-day="Sun"]').click()
    assert.equal(await page.locator('article').count(),2)
    await page.locator('.save').first().press('Space')
    assert.equal(await page.locator('#saved').innerText(),'Saved (1)')
    assert.ok(await page.locator('.save').first().evaluate(el=>el===document.activeElement))
    await page.locator('#saved').click()
    assert.equal(await page.locator('article').count(),1)
    await page.locator('.save').click()
    assert.equal(await page.locator('article').count(),0)
    await fits(page)

    await visit('examples/ledger.html')
    await fits(page)
    const qty=page.locator('#qty')
    await qty.fill('0')
    assert.equal(await page.locator('#save').isDisabled(),true)
    assert.ok(await page.locator('#error').textContent())
    await fits(page)
    await qty.fill('6')
    assert.equal(await page.getByText('Joint lowest').count(),2)
    await qty.fill('18')
    const best=page.locator('tr').filter({hasText:'Lowest total'})
    assert.match(await best.textContent(),/Deccan/)
    await page.locator('input[value="offset"]').press('ArrowDown')
    assert.ok(await page.locator('input[value="deccan"]').isChecked())
    await page.locator('#save').press('Enter')
    assert.match(await page.locator('#status').innerText(),/saved/)
    await page.reload()
    assert.equal(await qty.inputValue(),'18')
    await qty.fill('99')
    assert.ok(await page.locator('#plus').isDisabled())
    await fits(page)

    await visit('.review/Cadence-UI.html')
    await fits(page)
    const inbox=page.frameLocator('#inbox')
    const group=id=>inbox.locator('[data-room="'+id+'"]')
    const message=inbox.locator('#message')
    const back=async()=>{if(await inbox.locator('#back').isVisible())await inbox.locator('#back').click()}
    await group(0).click()
    await message.fill('Save the last print')
    await back()
    await group(1).click()
    assert.equal(await message.inputValue(),'')
    await back()
    await group(0).click()
    assert.equal(await message.inputValue(),'Save the last print')
    await inbox.locator('#send').click()
    assert.equal(await inbox.locator('#log').getByText('Save the last print',{exact:true}).count(),1)
    assert.equal(await message.inputValue(),'')
    await fits(await (await page.locator('#inbox').elementHandle()).contentFrame())
    await page.locator('[data-demo="fieldwork"]').click()
    const inner=page.frameLocator('#fieldwork')
    await inner.locator('[data-day="Sat"]').click()
    assert.equal(await inner.locator('article').count(),3)
    await page.locator('[data-demo="ledger"]').click()
    if(width>768) {
      await page.locator('[data-mode="mobile"]').click()
      assert.equal(await page.locator('#ledger').evaluate(el=>el.clientWidth),390)
    }
    await page.frameLocator('#ledger').locator('#qty').fill('6')
    assert.equal(await page.frameLocator('#ledger').getByText('Joint lowest').count(),2)
    await page.locator('[data-view="theme"]').click()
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
    await page.locator('[data-view="source"]').click()
    await page.locator('#file').selectOption('skills/cadence-ui/SKILL.md')
    assert.equal(await page.locator('#code').textContent(),readFileSync(new URL('../skills/cadence-ui/SKILL.md',import.meta.url),'utf8').replaceAll('\r\n','\n'))
    await fits(page)
    console.log('PASS '+width+'px • festival, quotes, review and exports')
    await page.close()
  }
  assert.deepEqual(problems,[])
} finally { await browser.close() }
