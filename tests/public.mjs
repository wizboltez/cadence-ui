import assert from 'node:assert/strict'
import { checkPublicPage } from '../skills/cadence-ui/scripts/public.mts'
import { budget } from '../skills/cadence-ui/scripts/context.mts'

export async function testPublic(browser) {
  const page = await browser.newPage({offline:true})
  const requests = []
  page.on('request',request => requests.push(request.url()))
  const head = '<title>Maps</title><meta name="Description" content="Trail maps">'
  const check = async (markup, metadata=head) => {
    await page.setContent('<!doctype html><head><base href="https://example.test/">'+metadata+'</head><body>'+markup)
    const before = await page.content()
    const result = await checkPublicPage(page)
    assert.equal(await page.content(), before)
    return result
  }
  try {
    assert.equal(await check('<h1>Trails</h1><h1>Routes</h1><img alt="">'),'')
    assert.equal(await check('<h1><img alt="Trails"></h1>'),'')
    assert.equal(await check('<div role="heading" aria-level="1" aria-labelledby="label"></div><p id="label">Map</p>',
      head+'<link rel="Canonical" href="/maps"><meta name="robots" content="index,nofollow,noimageindex,max-image-preview: none">'+
      '<script type="application/ld+json">{"@type":"Map"}</script><script type="application/json">{</script>'),'')

    const failures = await check('<h1 hidden>Map</h1><h1> </h1><h1 aria-hidden="true">Map</h1>'+
      '<h1 style="opacity:0">Map</h1><h1><img hidden alt="Map"></h1><img><img alt=""><img>'+
      '<script type="application/ld+json">[]</script><script type="APPLICATION/LD+JSON; charset=utf-8">{</script>',
      '<title> </title><meta name="description" content=" "><meta name="robots" content="index">'+
      '<meta name="Robots" content="follow,NOINDEX"><link rel="canonical" href="/maps">'+
      '<link rel="alternate canonical" href="https://[bad">')
    for (const expected of [/title/, /description/, /main heading/, /missing alt: 2/, /noindex/,
        /Duplicate canonical/, /Invalid canonical/, /Invalid JSON-LD in block 2/]) assert.match(failures, expected)
    assert.match(await check('<h1>Map</h1>',head+'<meta name="robots" content="none">'),/noindex/)
    for (const attr of ['', 'href=" "', 'href="mailto:maps@example.test"']) {
      assert.match(await check('<h1>Map</h1>',head+'<link rel="canonical" '+attr+'>'),/Invalid canonical/)
    }
    const many = await check('<script type="application/ld+json">{</script>'.repeat(30),'')
    assert.match(many,/title.*description.*heading/s)
    assert.ok(Buffer.byteLength(many+'\n') <= budget.validation_output)
    assert.deepEqual(requests,[])
  } finally { await page.close() }
}
