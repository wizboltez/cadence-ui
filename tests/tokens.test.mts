import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { generate, css, audit, type Direction } from '../skills/cadence-ui/scripts/tokens.mts'

const root = new URL('../skills/cadence-ui/',import.meta.url)
const catalogue:Direction[] = JSON.parse(readFileSync(new URL('assets/directions.json',root),'utf8'))
const command = fileURLToPath(new URL('scripts/cadence.mts',root))
const run = (...args:string[]) => spawnSync(process.execPath,[command,...args],{encoding:'utf8'})

test('IDs are unique, and every direction and declared pair is exercised',()=>{
  assert.equal(catalogue.length,8)
  assert.equal(new Set(catalogue.map(d=>d.id)).size,catalogue.length)
  for(const d of catalogue){
    const t=generate(d)
    assert.equal(t.colours.action,d.brand)
    assert.equal(audit(t).length,19)
    assert.ok(css(t).includes('--on-action: '+t.colours.onAction))
    assert.match(css(t),/--size-body: 1rem;/)
    assert.match(css(t),/prefers-reduced-motion/)
    assert.deepEqual(t,generate(d))
  }
})

test('light, dark, saturated and low-contrast brand seeds survive as identity',()=>{
  for (const d of catalogue) for (const seed of ['#FCE038','#FF00FF','#010101','#ffffff','#000000',d.surface,d.canvas,'#777777']) {
    const t=generate(d,seed,14)
    assert.equal(t.colours.brand,seed.toLowerCase())
    if(seed===d.surface) assert.notEqual(t.colours.action,seed)
    assert.notEqual(t.colours.action,t.colours.actionHover)
    assert.ok(audit(t).every(pair=>pair.ratio>=pair.min))
  }
})

test('an edited pair below the unrounded threshold fails with its role names',()=>{
  const t=generate(catalogue[0])
  t.colours.text='#705efa'
  assert.throws(()=>audit(t),/text\/surface/)
  assert.throws(()=>css(t),/text\/surface/)
})

test('refuse ambiguous units, broken scales, missing keys and CSS injections',()=>{
  const t=()=>generate(catalogue[0])
  for(const n of [13,22,NaN,Infinity]) assert.throws(()=>generate(catalogue[0],undefined,n))
  const a=t(); a.space[3]=a.space[2]; assert.throws(()=>css(a),/increasing/)
  const b=t(); b.type.title=-5; assert.throws(()=>audit(b),/type.title/)
  const c=t(); c.fonts.body='A";}body{color:red}'; assert.throws(()=>css(c),/name/)
  const d=t(); d.shade[500]='#efefef'; assert.throws(()=>audit(d),/Brand/)
  const e=t(); Reflect.deleteProperty(e.colours,'focus'); assert.throws(()=>audit(e),/colours/)
  const f=t(); Object.assign(f.motion,{fake:10}); assert.throws(()=>audit(f),/motion/)
})

test('CLI reads from another directory, round trips JSON, refuses overwrite',()=>{
  const folder=mkdtempSync(join(tmpdir(),'cadence-test-'))
  try {
    const target=join(folder,'New theme.json')
    const args=['make','press','--base','17','--brand','#fca001','--out',target]
    assert.equal(run(...args).status,0)
    const saved=readFileSync(target,'utf8')
    assert.equal(JSON.parse(saved).type.body,17)
    const check=run('check',target)
    assert.equal(check.status,0)
    assert.equal(check.stdout,'')
    assert.equal(check.stderr,'')
    const report=run('check',target,'--verbose')
    assert.equal(report.status,0)
    assert.equal(report.stderr,'')
    assert.equal(report.stdout.match(/meets /g)?.length,19)
    assert.match(report.stdout,/19 declared colour pairs passed/)
    assert.equal(run('check',target,'--verbose','--verbose').status,2)
    assert.equal(run('check',target,'--unknown').status,2)
    assert.equal(run('css',target).stdout,css(JSON.parse(saved)))
    assert.equal(run(...args).status,2)
    assert.equal(readFileSync(target,'utf8'),saved)
  } finally {rmSync(folder,{recursive:true,force:true})}
})

test('CLI check reports only failing pairs in stable order',()=>{
  const folder=mkdtempSync(join(tmpdir(),'cadence-test-'))
  try {
    const target=join(folder,'invalid.json')
    const t=generate(catalogue[0])
    t.colours.text=t.colours.canvas
    writeFileSync(target,JSON.stringify(t))
    const check=run('check',target)
    assert.equal(check.status,2)
    assert.equal(check.stdout,'')
    assert.match(check.stderr,/text\/canvas.*below 4\.5\r?\ntext\/surface.*below 4\.5/)
    assert.doesNotMatch(check.stderr,/meets|passed|Valid token structure/)
    assert.equal(run('check',target).stderr,check.stderr)
  } finally {rmSync(folder,{recursive:true,force:true})}
})

test('CLI failure, usage and contrast statuses are distinct',()=>{
  assert.equal(run('contrast','#000000','#ffffff').status,0)
  assert.equal(run('contrast','#705efa','#ffffff').status,1)
  for(const args of [['make','missing'],['make','pop','--base'],['make','studio','--format','js'],
    ['make','console','--brand','#fff'],['contrast','red','white'],['list','all'],['check']])
    assert.equal(run(...args).status,2)
})

test('router links, catalogue and starter prompt agree with the installation',()=>{
  const md=readFileSync(new URL('SKILL.md',root),'utf8')
  assert.match(md,/^---\r?\nname: cadence-ui\r?\ndescription: [^\n]+\n---/)
  assert.doesNotMatch(md,/\[TODO/)
  for(const m of md.matchAll(/\]\(([^)]+)\)/g)) assert.ok(readFileSync(new URL(m[1],root)).length)
  assert.match(readFileSync(new URL('agents/openai.yaml',root),'utf8'),/\$cadence-ui/)
  const guide=readFileSync(new URL('references/tokens.md',root),'utf8')
  for(const item of catalogue) assert.ok(guide.includes('`'+item.id+'`'))
})
