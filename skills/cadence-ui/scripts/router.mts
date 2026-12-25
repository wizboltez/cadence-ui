export type Entry = { id:string, heading:string, terms:string, hash:string, tokens:number }

// Split only at section boundaries. Keep checklists, code blocks and tables intact.
export function chunks(markdown:string) {
  const parts = markdown.replaceAll('\r\n','\n').trim().split(/(?=^## )/m)
  return parts.filter(part=>part.trim().includes('\n')).map(part=>({
    heading:part.split('\n')[0].replace(/^#+ /,'').trim(),
    body:part.trim()+'\n\n'
  }))
}
const words = (s:string) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
const overlap = (a:Set<string>,b:Set<string>) => [...a].filter(w=>b.has(w))

// Resolve multiword concepts before individual words can pull in an unrelated screen.
function topics(query:string) {
  const text=query.toLowerCase()
    .replace(/\b(?:technical\s+|on[- ]page\s+)?(?:search engine optimi[sz]ation|seo)\b/g,'seo')
    .replace(/\b(structured data|schema\.org|json[- ]ld)\b/g,'schema')
    .replace(/\bopen graph\b/g,'opengraph')
    .replace(/\bnext\.?js\b/g,'nextjs')
    .replace(/\bhigh[- ]craft\b/g,'highcraft')
    .replace(/\bwalk[- ]?(?:in|through)\b/g,'walkin')
    .replace(/\bscroll(?:ing)?[- ](?:stories|story|narrative|film)\b/g,'scrollstory')
    .replace(/\bscroll[- ](?:driven )?(?:effects?|animations?)\b/g,'motion')
    .replace(/\bmotion[- ]sites\b/g,'motionsites')
    .replace(/\b(?:web|public) search\b/g,'seo')
  const terms=words(text)
  if (/\b(landing|hero|awwwards|highcraft|showcase|homepage)\b/.test(text)) {
    for(const t of ['premium','rich','modern']) terms.delete(t)
  }
  return terms
}

export type Candidate = { id:string, hash:string, tokens:number, body:string, matches:string[], relevance:number }
export function rank(query:string, sections:Entry[], load:(file:string)=>string, fingerprint?:(body:string)=>string) {
  const wanted=topics(query)
  const tagged=sections.map(entry=>({entry,terms:words(entry.terms)}))
  const opened = new Map<string,ReturnType<typeof chunks>>()
  const found:Candidate[]=[]
  for(const {entry,terms} of tagged) {
    const matches = overlap(wanted,terms)
    if (!matches.length) continue
    const name = entry.id.split('/')[0]
    if (!opened.has(name)) opened.set(name,chunks(load(name)))
    const part = opened.get(name)!.find(c=>c.heading===entry.heading)
    if (!part) throw Error('Guide heading changed. Rebuild the index for '+entry.id)
    const {body}=part, hash=fingerprint ? fingerprint(body) : entry.hash
    const tokens = hash===entry.hash ? entry.tokens : new TextEncoder().encode(body).length
    // Reward specific terms and matches spanning several requested concepts.
    const relevance = matches.reduce((sum,term)=>
      sum+1/tagged.filter(e=>e.terms.has(term)).length,0) * matches.length
    found.push({id:entry.id,hash,tokens,body,matches,relevance})
  }
  return found.sort((a,b)=>b.relevance/b.tokens-a.relevance/a.tokens || (a.id<b.id?-1:a.id>b.id?1:0))
}

// A new task starts with zero slots in use. A revision may replace its own slot.
export function select(ranked:Candidate[], limit:number, seen:Record<string,string>={}) {
  const slots=new Set(Object.keys(seen))
  const chosen:Candidate[]=[], covered=new Set<string>(), signatures:Set<string>[]=[]
  function remember(c:Candidate) {
    c.matches.forEach(m=>covered.add(m))
    signatures.push(words(c.body.replace(/^#+ .*\n/,'')))
  }
  for(const c of ranked) if(seen[c.id]===c.hash) remember(c)
  for(const c of ranked) {
    if (slots.size>=3 && !slots.has(c.id)) continue
    if (c.tokens>limit || !c.matches.some(m=>!covered.has(m))) continue
    const terms=words(c.body.replace(/^#+ .*\n/,''))
    if (signatures.some(s=>overlap(s,terms).length / new Set([...s,...terms]).size>=0.85)) {
      // The equivalent passage already answers these terms. Skip weaker fallbacks too.
      c.matches.forEach(m=>covered.add(m))
      continue
    }
    chosen.push(c)
    slots.add(c.id)
    limit-=c.tokens
    remember(c)
  }
  return chosen
}
