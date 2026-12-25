import { readFileSync, writeFileSync, existsSync, lstatSync } from 'node:fs'
import { createHash } from 'node:crypto'

import {rank, select, type Entry} from './router.mts'
export {chunks, select, type Candidate} from './router.mts'
type Budget = { core:number, references:number, retrieval_results:number, validation_output:number }
type Catalog = { context_budget:Budget, core:{hash:string, tokens:number}, sections:Entry[] }
export const catalog:Catalog = JSON.parse(readFileSync(new URL('../assets/context.json',import.meta.url),'utf8'))
export const budget = catalog.context_budget
export const digest = (s:string) => createHash('sha256').update(s).digest('hex').slice(0,24)
const bytes = (s:string) => Buffer.byteLength(s,'utf8')

// Each UTF-8 byte costs at most one o200k token. Use that upper bound for arbitrary diagnostics.
export function failureMessage(error:unknown):string {
  const message = error instanceof Error ? error.message : String(error)
  const unique = new Set(message.replace(/\x1B\[[0-9;]*m/g,'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean))
  const text = [...unique].join('\n') || 'Validation failed'
  const max = budget.validation_output - 1 // Reserve the CLI newline.
  if (bytes(text)<=max) return text
  let result=''
  for (const char of text) {
    if (bytes(result)+bytes(char)>max-3) break
    result+=char
  }
  return result.trimEnd()+'...'
}

export function search(query:string, sections=catalog.sections,
    load=(file:string)=>readFileSync(new URL('../references/'+file+'.md',import.meta.url),'utf8')) {
  return rank(query,sections,load,digest)
}

type State = { format:'cadence-1', references:number, retrieval_results:number, seen:Record<string,string>, listed:string[] }
function state(file?:string):State {
  if (!file || !existsSync(file)) return {format:'cadence-1',references:0,retrieval_results:0,seen:{},listed:[]}
  const stat=lstatSync(file)
  if(!stat.isFile() || stat.nlink!==1 || stat.size>100000) throw Error('Choose a fresh task state file.')
  let data
  try {data=JSON.parse(readFileSync(file,'utf8'))} catch {}
  if (data?.format!=='cadence-1' || !data.seen || typeof data.seen!=='object' || Array.isArray(data.seen) ||
    !Array.isArray(data.listed) || ![...Object.values(data.seen),...data.listed].every(v=>typeof v==='string') ||
    ![data.references,data.retrieval_results].every(n=>Number.isSafeInteger(n)&&n>=0)) {
    throw Error('Use a new path or an existing Cadence task state. No file was written.')
  }
  return data
}

export function runContext([query,...args]:string[]) {
  if (!query?.trim() || query.startsWith('--')) throw Error('Use context "UI terms" [--index] [--limit N] [--state FILE]')
  let index=false, path:string|undefined, limit:number|undefined
  while(args.length) {
    const k=args.shift(), v=args[0]
    if (k==='--index'&&!index) index=true
    else if (k==='--limit'&&limit===undefined&&/^\d+$/.test(v)&&Number.isSafeInteger(Number(v))) limit=Number(args.shift())
    else if (k==='--state'&&!path&&v&&!v.startsWith('--')) path=args.shift()
    else throw Error('Invalid or repeated context option')
  }
  const old=!!path && existsSync(path), task=state(path)
  const key=index?'retrieval_results':'references'
  let remaining=Math.min(limit??Infinity,budget[key]-task[key])
  const ranked=search(query)
  let output=''
  if(index) {
    for (const c of ranked) {
      const line=c.id+' '+c.tokens+'\n'
      if (bytes(line)>remaining || task.listed.includes(c.hash) || task.seen[c.id]===c.hash) continue
      output+=line
      task.listed.push(c.hash)
      remaining-=bytes(line)
    }
    task.retrieval_results+=bytes(output)
  } else {
    for (const c of select(ranked,remaining,task.seen)) {
      output+=c.body
      task.seen[c.id]=c.hash
      task.references+=c.tokens
    }
  }
  if(path && output) writeFileSync(path,JSON.stringify(task),{flag:old?'w':'wx',mode:0o600})
  process.stdout.write(output)
}
