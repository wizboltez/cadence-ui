// Development only. Store counts and digests, never the tokenizer, in the distributed skill.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { budget, chunks, digest } from '../skills/cadence-ui/scripts/context.mts'

const root = new URL('../skills/cadence-ui/',import.meta.url)
const read = path=>readFileSync(new URL(path,root),'utf8').replaceAll('\r\n','\n')
const hints = {
  'behaviour': [
    ['flow','behaviour behavior interactions permission permissions'],
    ['states','states loading empty failed failure error errors recovery retry refresh success offline pending submission'],
    ['controls','feedback controls focus notification alerts semantic buttons forms dialog dialogs modal keyboard'],
    ['motion','motion animate animated animation animations transition transitions easing popover popovers tooltip tooltips spring springs microinteractions emil interruptible']
  ],
  'chat': [['','chat chats inbox messaging messenger messages whatsapp discord channels channel conversation conversations composer unread drafts dm dms mentions']],
  'direction': [
    ['brief','brief personality audience art direction mood premium rich modern'],
    ['inspiration','inspiration references reference screenshot screenshots moodboard'],
    ['composition','composition concept expressive storytelling'],
    ['simplify','simplify clutter generic template filler decorative decoration']
  ],
  'engineering': [
    ['','implement implementation build engineering frontend architecture component components state ownership reuse tailwind primitives shadcn'],
    ['react','react nextjs hydration props slots variants hooks'],
    ['speed','performance latency loadingtime lcp cls inp waterfall bundle rerenders rendering vitals']
  ],
  'feeds': [['','feed feeds linkedin instagram insta stream post posts timeline stories carousel reels']],
  'media': [['','media video audio playback play listen youtube yt spotify player podcast queue']],
  'plan': [['','analysis analyze analyse plan planning diagnosis diagnose findings prioritize prioritise roadmap handoff recommendations triage effort risk confidence']],
  'public': [
    ['showcase','showcase awwwards landing marketing hero highcraft campaign homepage immersive webgl gsap'],
    ['cinematic','cinematic motionsites scrollstory scrollytelling walkthrough walkin storyboard scrubbing scrub storytellingfilm'],
    ['seo','seo metadata canonical indexing indexable searchengine crawlable discoverability discoverable sitemap schema jsonld noindex robots opengraph']
  ],
  'review': [
    ['evidence','evidence observations assumptions'],
    ['hierarchy','hierarchy legibility critique polish audit review alignment'],
    ['access','keyboard navigation accessibility screenreader readers reader responsiveness responsive zoom reflow overflow'],
    ['canvas','embedded iframe host dark light transparent canvas preview invisible unreadable contrast background'],
    ['report','wcag targets reporting report severity']
  ],
  'surfaces': [
    ['layout','layout layouts surface surfaces'],
    ['procurement','dashboard dashboards procurement quotes quote vendor vendex b2b marketplace comparison suppliers analytics enterprise'],
    ['developer','developer technical console logs terminal devtools'],
    ['store','store ecommerce booking checkout cart commerce basket shopping'],
    ['conference','conference kcd events event schedule programme tickets launch meetup'],
    ['portfolio','portfolio editorial publication blog magazine articles'],
    ['gallery','camera gallery maker photo photos capture huehunter hue hunter photography images'],
    ['form','forms form settings login signup onboarding preferences'],
    ['density','spacing grid density data table tables compact dense whitespace'],
    ['example','shipments shipment']
  ],
  'threads': [['','discussion discussions threads thread comments nesting reddit replies moderation forum']],
  'tokens': [
    ['generate','tokens token generate theme css json generator scale variables'],
    ['palette','palette ramp oklch shades directions seed'],
    ['validate','validate validation check contrast pairs']
  ],
  'visual-system': [
    ['identity','brand identity branding consistency guidelines logo logos wordmark rebrand branded'],
    ['type','typography type font fonts typeface fontpair pairing pairings serif minimal minimalist luxury brutalist y2k retro playful'],
    ['colours','colors color colours colour harmony accent status'],
    ['icons','icon icons imagery iconography licence license lucide phosphor assets']
  ],
  'workspace': [['','workspace workspaces routes projects project sidebar navigation screens app saas linear github filters search results selection shortcut shortcuts']]
}

// o200k_base pre-tokenization and adjacent byte-pair merges for ordinary text.
// https://github.com/openai/tiktoken/blob/main/tiktoken_ext/openai_public.py
if (!process.argv[2]) throw Error('Supply the path to o200k_base.tiktoken')
const raw=readFileSync(process.argv[2])
if (createHash('sha256').update(raw).digest('hex')!=='446a9538cb6c348e3516120d7c08b09f57c36495e2acfffe59a5bf8b0cfb1a2d')
  throw Error('Unexpected o200k_base ranks')
const ranks=new Map(raw.toString('ascii').trim().split('\n').map(line=>{
  const [bytes, rank]=line.split(' ')
  return [Buffer.from(bytes,'base64').toString('latin1'), Number(rank)]
}))
const pattern=/[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]*[\p{Ll}\p{Lm}\p{Lo}\p{M}]+(?:'[sStTmMdD]|'[rR][eE]|'[vV][eE]|'[lL][lL])?|[^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]+[\p{Ll}\p{Lm}\p{Lo}\p{M}]*(?:'[sStTmMdD]|'[rR][eE]|'[vV][eE]|'[lL][lL])?|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n/]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu
function measure(text) {
  let tokens=0
  for(const [piece] of text.matchAll(pattern)) {
    const segment=Buffer.from(piece).toString('latin1')
    if(ranks.has(segment)) {tokens++; continue}
    const parts=segment.split('')
    while(parts.length>1) {
      let best=Infinity,index=-1
      for(let i=0;i<parts.length-1;i++) {
        const rank=ranks.get(parts[i]+parts[i+1])
        if(rank<best) {index=i;best=rank}
      }
      if(index<0)break
      parts.splice(index,2,parts[index]+parts[index+1])
    }
    tokens+=parts.length
  }
  return {hash:digest(text),tokens}
}
const core=measure(read('SKILL.md'))
if (core.tokens>budget.core) throw Error('Core exceeds its budget. Shorten optional guidance, never truncate.')
const sections=readdirSync(new URL('references/',root)).sort().filter(f=>f.endsWith('.md')).flatMap(file=>{
  const name=file.slice(0,-3), parts=chunks(read('references/'+file))
  if (parts.length!==hints[name]?.length) throw Error('Update topic hints for '+name)
  return parts.map(({heading,body},i)=>{
    const [suffix,terms]=hints[name][i]
    return {id:suffix?name+'/'+suffix:name,heading,terms,...measure(body)}
  })
})
writeFileSync(new URL('assets/context.json',root),JSON.stringify({context_budget:budget,core,sections},null,2)+'\n')
