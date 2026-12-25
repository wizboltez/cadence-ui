#!/usr/bin/env node
import {readFileSync, writeFileSync} from 'node:fs'
import {contrast} from './color.mts'
import {generate, audit, css, type Direction} from './tokens.mts'

const guide = `Run node scripts/cadence.mts with one command
  list
  make PROFILE [--brand "#RRGGBB"] [--base 16] [--format json|css] [--out FILE]
  check TOKENS.json
  css TOKENS.json [--out FILE]
  contrast "#RRGGBB" "#RRGGBB"

Output goes to stdout by default. --out creates a new file and refuses to overwrite.`
const profiles:Direction[] = JSON.parse(readFileSync(new URL('../assets/directions.json', import.meta.url),'utf8'))

function options(args:string[], allowed:string[]) {
  const values = new Map<string,string>()
  for (let i=0; i<args.length; i+=2) {
    const flag = args[i], value = args[i+1]
    if (!allowed.includes(flag) || !value || value.startsWith('--') || values.has(flag))
      throw Error('Unknown, repeated or incomplete option ' + flag)
    values.set(flag,value)
  }
  return values
}
function emit(data:string, file?:string) {
  if (file) writeFileSync(file,data,{flag:'wx',encoding:'utf8'})
  else process.stdout.write(data)
}
function main([command,arg,...rest]:string[]) {
  if (!command || command === '--help') return console.log(guide)
  if (command === 'list' && !arg) {
    for (const d of profiles) console.log(d.id.padEnd(10),d.style.padEnd(16),d.job)
    return
  }
  if (command === 'contrast' && arg && rest.length === 1) {
    const ratio=contrast(arg,rest[0])
    const status=(min:number)=>ratio >= min ? 'pass' : 'fail'
    console.log(ratio.toFixed(5)+':1   normal text '+status(4.5)+'   large text / essential UI '+status(3))
    if (ratio < 4.5) process.exitCode=1
    return
  }
  if (command === 'make' && arg) {
    const d=profiles.find(x=>x.id===arg)
    if (!d) throw Error('Unknown direction. Run list to see the available IDs.')
    const opt=options(rest,['--brand','--base','--format','--out'])
    const format=opt.get('--format') ?? 'json'
    if (!['json','css'].includes(format)) throw Error('Choose css or json')
    const result=generate(d,opt.get('--brand'),Number(opt.get('--base')??16))
    emit(format==='css'?css(result):JSON.stringify(result,null,2)+'\n',opt.get('--out'))
    return
  }
  if ((command==='css'||command==='check') && arg) {
    const opt=options(rest,command==='css'?['--out']:[])
    const t=JSON.parse(readFileSync(arg,'utf8').replace(/^\uFEFF/,''))
    if (command==='css') return emit(css(t),opt.get('--out'))
    const results=audit(t)
    for (const {fg,bg,ratio,min} of results)
      console.log((fg+' / '+bg).padEnd(25),ratio.toFixed(3)+':1', 'meets '+min+':1')
    console.log('Valid token structure. '+results.length+' declared colour pairs passed. Inspect the rendered UI separately.')
    return
  }
  throw Error(guide)
}
try {main(process.argv.slice(2))}
catch(e) {
  console.error(e instanceof Error ? e.message : String(e))
  process.exitCode=2
}
