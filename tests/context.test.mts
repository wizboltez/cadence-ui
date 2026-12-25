import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {budget, catalog, chunks, digest, failureMessage, search, select} from '../skills/cadence-ui/scripts/context.mts'

const root=new URL('../skills/cadence-ui/',import.meta.url)
const read=(file:string)=>readFileSync(new URL(file,root),'utf8').replaceAll('\r\n','\n')
const command=fileURLToPath(new URL('scripts/cadence.mts',root))
const run=(...args:string[])=>spawnSync(process.execPath,[command,'context',...args],{encoding:'utf8'})
const pick=(q:string)=>select(search(q),budget.references)

test('core remains mandatory and independently budgeted, index covers all current sections',()=>{
  assert.deepEqual(budget,{core:500,references:1500,retrieval_results:500,validation_output:300})
  assert.equal(catalog.core.hash,digest(read('SKILL.md')))
  assert.ok(catalog.core.tokens>0 && catalog.core.tokens<=budget.core)
  const ids=new Set(catalog.sections.map(e=>e.id))
  assert.equal(ids.size,catalog.sections.length)
  let n=0
  for(const file of readdirSync(new URL('references/',root)).filter(f=>f.endsWith('.md'))) {
    for(const section of chunks(read('references/'+file))) {
      const e=catalog.sections.find(row=>row.hash===digest(section.body))
      assert.ok(e && e.id.split('/')[0]+'.md'===file && e.heading===section.heading,file+' needs reindexing')
      assert.ok(e.tokens>0 && e.tokens<=budget.references)
      n++
    }
  }
  assert.equal(n,ids.size)
  assert.deepEqual(select(search('dashboard'),0),[])
  assert.deepEqual(pick('postgresql migrations'),[])
})
test('routing distinguishes three product decisions and narrow, multi-part requests',()=>{
  for(const [prompt,expected] of [
    ['supplier quotes procurement','surfaces/procurement'],['colour hunt camera gallery','surfaces/gallery'],
    ['KCD Pune conference schedule','surfaces/conference'],['WhatsApp drafts','chat'],
    ['LinkedIn posts','feeds'],['reddit thread','threads'],['YouTube player','media'],
    ['GitHub workspace','workspace'],['dark host invisible title','review/canvas']
  ]) assert.equal(pick(prompt)[0].id,expected,prompt)
  assert.deepEqual(pick('dashboard typography').map(x=>x.id).sort(),['surfaces/procurement','visual-system/type'])
  const opened:string[]=[]
  const results=search('chat',catalog.sections,f=>{opened.push(f);return read('references/'+f+'.md')})
  assert.deepEqual(opened,['chat'])
  assert.equal(results.length,1)
  assert.deepEqual(select(results,results[0].tokens-1),[])
  assert.equal(select(results,results[0].tokens).length,1)
})
test('decisions route to their own guides without using spare slots for unrelated matches',()=>{
  const ids=(q:string)=>pick(q).map(x=>x.id).sort()
  for(const [brief,section] of [
    ['Analysis and planning','plan'],
    ['Brand visual identity','visual-system/identity'],
    ['Page transitions and scroll effects','behaviour/motion'],
    ['Technical SEO','public/seo'],
    ['Search engine optimisation and structured data','public/seo'],
    ['Search results in a private workspace','workspace'],
    ['Technical console','surfaces/developer'],
    ['High-craft website','public/showcase'],
    ['MotionSites cinematic walk-in tour','public/cinematic'],
    ['scroll story','public/cinematic']
  ]) assert.deepEqual(ids(brief),[section],brief)
  assert.deepEqual(ids('Implementation in React Next.js with Tailwind'),['engineering','engineering/react'])
  assert.deepEqual(ids('premium Awwwards landing page with motion and SEO'),
    ['behaviour/motion','public/seo','public/showcase'])
  assert.deepEqual(ids('Plan a checkout'),['plan','surfaces/store'])
  assert.deepEqual(ids('brand guidelines'),['visual-system/identity'])
})
test('social platform requests retrieve a complete flow and return path',()=>{
  for(const [query,id,name] of [
    ['Insta carousel','feeds','Instagram'],['LinkedIn','feeds','LinkedIn'],
    ['WhatsApp messages','chat','WhatsApp'],['Discord channels','chat','Discord'],
    ['Reddit thread','threads','Reddit'],['YT playback','media','YouTube'],
    ['Spotify queue','media','Spotify']
  ]) {
    const [result,...extra]=pick(query)
    assert.equal(result.id,id)
    assert.ok(result.body.includes(name))
    assert.deepEqual(extra,[])
  }
  assert.deepEqual(pick('Discord Reddit Insta').map(c=>c.id).sort(),['chat','feeds','threads'])
})
test('same relevance prefers cheaper guidance, repeated and nearly identical content is skipped',()=>{
  const template=catalog.sections[0]
  const entries=['long','short','variant'].map((id,i)=>({...template,id,heading:id,terms:i===2?'other':'target'}))
  const load=(id:string)=>'## '+id+'\n\n'+(id==='long'?'costlier '.repeat(30):'A clear button should say what it does in the current view.'+(id==='variant'?' Today.':''))
  const results=search('target other',entries,load)
  const equal=search('target',entries,load)
  assert.equal(equal[0].id,'short')
  assert.equal(equal[0].tokens,Buffer.byteLength(equal[0].body))
  assert.equal(select(results,1000).length,1)
  const single=pick('chat')[0]
  assert.deepEqual(select([single],1500,{chat:single.hash}),[])
  const changed=search('chat',catalog.sections,f=>read('references/'+f+'.md')+'\nA revised check.')
  assert.equal(select(changed,1500,{chat:single.hash}).length,1)
})
test('CLI enforces session limits, no repeats or overwrites, and separate bounded result lists',()=>{
  const tmp=mkdtempSync(join(tmpdir(),'cadence-ctx-'))
  try {
    const path=join(tmp,'session.json')
    const query=(q:string,...args:string[])=>{
      const result=run(q,'--state',path,...args)
      assert.equal(result.status,0,result.stderr)
      return result.stdout
    }
    const all=catalog.sections.map(e=>e.terms).join(' ')
    const listing=query(all,'--index')
    assert.ok(listing.length>0 && Buffer.byteLength(listing)<=500 && !listing.includes('#'))
    const first=query('chat')
    assert.ok(first.includes('WhatsApp'))
    assert.equal(query('discord'),'')
    const final=query(all,'--limit','99999')
    assert.ok(final)
    assert.equal(query('unread media dashboard thread settings search'),'')
    const state=JSON.parse(readFileSync(path,'utf8'))
    assert.equal(Object.keys(state.seen).length,3)
    assert.ok(state.references<=1500 && state.retrieval_results<=500)
    assert.ok(!JSON.stringify(state).includes('WhatsApp'))
    assert.equal(run('chat','--limit','-1').status,2)
    writeFileSync(path,'user data')
    assert.equal(run('chat','--state',path).status,2)
    assert.equal(readFileSync(path,'utf8'),'user data')
  } finally {rmSync(tmp,{recursive:true,force:true})}
})
test('strict failure output keeps distinct failures and safe Unicode boundaries',()=>{
  assert.equal(failureMessage(Error('failed A\nfailed A\nfailed B')),'failed A\nfailed B')
  const capped=failureMessage('बदल '.repeat(600))
  assert.ok(Buffer.byteLength(capped+'\n')<=budget.validation_output)
  assert.ok(!capped.includes('�'))
})
