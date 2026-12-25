import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { checkCanvas } from '../skills/cadence-ui/scripts/canvas.mts'
import { testPublic } from './public.mjs'

const {chromium} = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined})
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
} finally { await browser.close() }
