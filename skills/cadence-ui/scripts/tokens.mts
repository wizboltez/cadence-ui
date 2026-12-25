import { contrast, hex, ink, ramp } from './color.mts'

export type Direction = {
  id: string, style: string, job: string, move: string,
  display: string, body: string, icons: string,
  ratio: number, unit: number, radius: number, canvas: string,
  surface: string, text: string, muted: string, brand: string, accent: string
}
const roles = [
  'canvas', 'surface', 'text', 'muted', 'brand', 'action', 'actionHover',
  'onAction', 'accent', 'onAccent', 'control', 'line', 'focus', 'success', 'error'
] as const
type Role = typeof roles[number]
type Pair = [Role, Role, number]
const contexts = ['canvas', 'surface'] as const
export const pairs: Pair[] = [
  ['onAction', 'action', 4.5], ['onAction', 'actionHover', 4.5], ['onAccent', 'accent', 4.5]
]
for (const bg of contexts) {
  for (const fg of ['text', 'muted', 'success', 'error'] as const) pairs.push([fg, bg, 4.5])
  for (const fg of ['action', 'actionHover', 'control', 'focus'] as const) pairs.push([fg, bg, 3])
}
const spaces = [1, 2, 3, 4, 6, 8, 12, 16]
const stops = [50,100,200,300,400,500,600,700,800,900,950]
const typeNames = ['caption', 'body', 'lead', 'heading', 'title', 'display']
const round = (x:number) => Math.round(x * 100) / 100

function range(n:number, min:number, max:number, label:string) {
  if (!Number.isFinite(n) || n < min || n > max) throw Error(label + ' must be ' + min + '–' + max)
  return n
}

// A brand ramp can jump across the whole band where the label and the
// button boundary are both legible. Probe smaller changes in either direction.
function refineHover(action:string, label:string, fits:(c:string)=>boolean) {
  let best = action
  for (const endpoint of [0,255]) {
    for (let p=1; p<=100; p++) {
      const swatch = '#' + [1,3,5].map(i=>{
        const c = parseInt(action.slice(i,i+2),16)
        return Math.round(c+(endpoint-c)*p/100).toString(16).padStart(2,'0')
      }).join('')
      if (!fits(swatch) || contrast(swatch,label)<4.5) break
      if (contrast(action,swatch)>contrast(action,best)) best=swatch
      if (contrast(action,best)>=1.18) return best
    }
  }
  return best
}

export function generate(d:Direction, brand = d.brand, base = 16) {
  range(base, 14, 20, 'Body size')
  const ratio = range(d.ratio, 1.1, 1.4, 'Type ratio')
  const unit = range(d.unit, 2, 8, 'Spacing unit')
  const seed = hex(brand)
  const shade = ramp(seed)
  const dark = contrast(d.canvas, '#ffffff') > contrast(d.canvas, '#000000')
  const order = [500,400,600,300,700,200,800,100,900,50,950]
  const onBoth = (c:string) => contexts.every(key => contrast(c,d[key]) >= 3)
  const candidates = [...new Set([...order.map(i=>shade[i]), d.text, dark ? '#ffffff' : '#000000'])].filter(onBoth)
  const action = candidates[0]
  if (!action) throw Error('Choose surfaces that can share an action colour')
  const onAction = ink(action)
  const usable = candidates.filter(c => contrast(c,onAction) >= 4.5)
  const hover = usable.find(c => contrast(action,c) >= 1.15) ?? refineHover(action,onAction,onBoth)
  const colours = {
    canvas:d.canvas, surface:d.surface, text:d.text, muted:d.muted,
    brand:seed, action, actionHover:hover, onAction,
    accent:d.accent, onAccent:ink(d.accent), control:d.muted,
    line:dark?'#394555':'#d5d7da', focus:action,
    success:dark?'#7be2ae':'#126141', error:dark?'#ffacaa':'#a22227'
  }
  const type = Object.fromEntries(typeNames.map((key,i) =>
    [key, i === 0 ? Math.max(12, round(base / ratio)) : round(base * ratio ** (i - 1))]))
  const space:Record<string,number> = Object.fromEntries(spaces.map(n=>[n,unit * n]))
  const tokens = {version:1, direction:d.id, fonts:{display:d.display, body:d.body},
    icons:d.icons, colours, shade, type, space, radius:d.radius,
    motion:{feedback:120, reveal:200}}
  audit(tokens)
  return tokens
}

export type Tokens = ReturnType<typeof generate>
function expectKeys(obj:object, keys:readonly (number|string)[], label:string) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) ||
      Object.keys(obj).sort().join('|') !== keys.map(String).sort().join('|') ||
      !keys.every(k => Object.hasOwn(obj,k))) throw Error('Invalid or missing keys in ' + label)
}
export function audit(t:Tokens):{fg:Role,bg:Role,min:number,ratio:number}[] {
  expectKeys(t,['version','direction','fonts','icons','colours','shade','type','space','radius','motion'],'tokens')
  if (t.version !== 1) throw Error('Unknown schema version')
  expectKeys(t.fonts,['body','display'],'fonts')
  for (const name of [t.direction,t.icons,t.fonts.body,t.fonts.display])
    if (typeof name !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,79}$/u.test(name)) throw Error('Invalid name ' + name)
  expectKeys(t.colours,roles,'colours')
  expectKeys(t.shade,stops,'shade')
  for (const value of [...Object.values(t.colours),...Object.values(t.shade)]) hex(value)
  if (hex(t.shade[500]) !== hex(t.colours.brand)) throw Error('Brand must match shade 500')
  for (const [obj,names,label] of [[t.type,typeNames,'type'],[t.space,spaces,'space']] as const) {
    expectKeys(obj,names,label)
    let last = 0
    for (const key of names) {
      const size = range(obj[key], label === 'type' ? 12 : 1, 256, label + '.' + key)
      if (size <= last) throw Error(label + ' must be strictly increasing')
      last = size
    }
  }
  range(t.type.body,14,20,'Body size')
  range(t.radius,0,100,'Radius')
  expectKeys(t.motion,['feedback','reveal'],'motion')
  for (const n of Object.values(t.motion)) range(n,0,1000,'Duration')
  const result = pairs.map(([fg,bg,min])=>({fg,bg,min,ratio:contrast(t.colours[fg],t.colours[bg])}))
  const failures = result.filter(x=>x.ratio < x.min)
  if (failures.length) throw Error(failures.map(x=>x.fg + '/' + x.bg + ' ' +
    x.ratio.toFixed(4) + ' below ' + x.min).join('\n'))
  return result
}

export function css(t:Tokens) {
  audit(t)
  const lines = [':root {']
  const add = (name:string, value:string) =>
    lines.push('  --' + name.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()) + ': ' + value + ';')
  for (const key of roles) add(key,t.colours[key])
  for (const key of stops) add('brand-'+key,t.shade[key])
  const rem = (px:number) => +(px/16).toFixed(5) + 'rem'
  for (const key of typeNames) add('size-'+key,rem(t.type[key]))
  for (const key of spaces) add('space-'+key,rem(t.space[key]))
  for (const key of ['body','display'] as const) {
    const font = t.fonts[key]
    const fallback = /Serif|Fraunces|Bodoni/.test(font) ? 'Georgia, serif' : 'system-ui, sans-serif'
    add('font-'+key, '"' + font + '", ' + fallback)
  }
  add('radius',rem(t.radius))
  for (const [k,v] of Object.entries(t.motion)) add('duration-'+k,v+'ms')
  lines.push('}', '', '@media (prefers-reduced-motion: reduce) {',
    '  :root { --duration-feedback: 0ms; --duration-reveal: 0ms; }','}', '')
  return lines.join('\n')
}
