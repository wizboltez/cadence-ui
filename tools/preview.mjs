import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname, join, resolve} from 'node:path'
import {stripTypeScriptTypes} from 'node:module'
import {catalog, search} from '../skills/cadence-ui/scripts/context.mts'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = p => readFileSync(join(root,p),'utf8').replaceAll('\r\n','\n')
const main = 'skills/cadence-ui/'
const files = ['SKILL.md', 'agents/openai.yaml','assets/directions.json','assets/context.json',
  ...['references','scripts'].flatMap(dir=>readdirSync(join(root,main,dir)).sort().filter(x=>/^[a-z-]+\.(?:md|mts)$/.test(x)).map(x=>dir+'/'+x))]
const repo = [...files.map(p=>main+p),'README.md','examples/fieldwork.html','examples/ledger.html','examples/inbox.html',
  'evaluations/briefs.json','evaluations/review.md','tests/color.test.mts','tests/tokens.test.mts',
  'tests/context.test.mts','tests/browser.mjs','package.json','tools/index-context.mjs','tools/preview.mjs','tools/preview.html','.gitignore','.gitattributes']
const source = Object.fromEntries(repo.map(path=>[path,read(path)]))
// Embed only the repository's pure browser-compatible modules. Keep file contents inert.
const engine = ['color','tokens'].map(name=>{
  const code=source[main+'scripts/'+name+'.mts'].replace(/^import .*from '.\/color.mts'\s*$/m,'')
  return stripTypeScriptTypes(code).replace(/^export /gm,'')
}).join('\n')
// Verify every bundled section before reusing its manifest digest in the read-only preview.
const entries=catalog.sections
const checked=search(entries.map(e=>e.terms).join(' '),entries,name=>source[main+'references/'+name+'.md'])
const hashes=new Map(checked.map(c=>[c.id,c.hash]))
if(entries.some(e=>hashes.get(e.id)!==e.hash)) throw Error('Guide changed. Rebuild the context index.')
const context=source[main+'scripts/context.mts'].split('\ntype State =')[0]
const retrieval=stripTypeScriptTypes(context.slice(context.indexOf('export function chunks')))
  .replace(/^export /gm,'')
  .replace(/load=.*readFileSync.*$/m,'load=loadGuide) {')
  .replace('digest(body)','entry.hash')
if (/<\/script/i.test(engine+retrieval)) throw Error('Unexpected script terminator')
const payload=JSON.stringify(source).replaceAll('<','\\u003c')
const result=source['tools/preview.html'].replace('/* ENGINE */',()=>engine)
  .replace('/* RETRIEVAL */',()=>retrieval).replace('/* SOURCES */{}',()=>payload)
const path=resolve(process.argv[2] || join(root,'.review','Cadence-UI.html'))
mkdirSync(dirname(path),{recursive:true})
writeFileSync(path,result)
console.log('Built '+path)
