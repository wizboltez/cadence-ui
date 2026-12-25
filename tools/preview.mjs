import {mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname, join, resolve} from 'node:path'
import {stripTypeScriptTypes} from 'node:module'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = p => readFileSync(join(root,p),'utf8').replaceAll('\r\n','\n')
const main = 'skills/cadence-ui/'
const files = ['SKILL.md', 'agents/openai.yaml','assets/directions.json',
  ...['references','scripts'].flatMap(dir=>readdirSync(join(root,main,dir)).sort().filter(x=>/^[a-z-]+\.(?:md|mts)$/.test(x)).map(x=>dir+'/'+x))]
const repo = [...files.map(p=>main+p),'README.md','examples/fieldwork.html','examples/ledger.html','examples/inbox.html',
  'evaluations/briefs.json','evaluations/review.md','tests/color.test.mts','tests/tokens.test.mts',
  'tests/browser.mjs','package.json','tools/preview.mjs','tools/preview.html','.gitignore','.gitattributes']
const source = Object.fromEntries(repo.map(path=>[path,read(path)]))
// Embed only the repository's pure browser-compatible modules. Keep file contents inert.
const engine = ['color','tokens'].map(name=>{
  const code=source[main+'scripts/'+name+'.mts'].replace(/^import .*from '.\/color.mts'\s*$/m,'')
  return stripTypeScriptTypes(code).replace(/^export /gm,'')
}).join('\n')
if (/<\/script/i.test(engine)) throw Error('Unexpected script terminator')
const payload=JSON.stringify(source).replaceAll('<','\\u003c')
const result=source['tools/preview.html'].replace('/* ENGINE */',()=>engine).replace('/* SOURCES */{}',()=>payload)
const path=resolve(process.argv[2] || join(root,'.review','Cadence-UI.html'))
mkdirSync(dirname(path),{recursive:true})
writeFileSync(path,result)
console.log('Built '+path)
