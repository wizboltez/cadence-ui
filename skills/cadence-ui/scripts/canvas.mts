import {contrast} from './color.mts'
import {failureMessage} from './context.mts'

type View = {evaluate<T>(inspect: () => T): Promise<T>}
type Layer = {color: string, opacity: number, image: boolean, effect: boolean}
type Sample = {label: string, color: string, min: number, layers: Layer[]}

// Runs entirely in the page or frame. Inspect text owners, including styled
// spans inside headings and links, without counting their containers twice.
function samples(): Sample[] {
  const result: Sample[] = [], seen = new Set<HTMLElement>()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  owners: for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement
    if (!(el instanceof HTMLElement) || seen.has(el) || el.closest('script,style,:disabled')) continue
    const text = node.nodeValue?.trim()
    if (!text) continue
    range.selectNodeContents(node)
    if (!range.getBoundingClientRect().width) continue
    seen.add(el)
    const style = getComputedStyle(el), size = parseFloat(style.fontSize)
    if (!size || style.visibility !== 'visible') continue
    const layers: Layer[] = []
    for (let p: HTMLElement|null = el; p; p = p.parentElement) {
      const s = getComputedStyle(p)
      if (s.display === 'contents') continue
      if (s.opacity === '0' || s.contentVisibility === 'hidden' ||
          s.clipPath === 'inset(50%)' || s.clip === 'rect(0px, 0px, 0px, 0px)') continue owners
      layers.push({
        color:s.backgroundColor, opacity:Number(s.opacity), image:s.backgroundImage !== 'none',
        effect:s.filter !== 'none' || s.mixBlendMode !== 'normal' || s.backgroundClip === 'text'
      })
    }
    const label = el.localName + ' "' + text.replace(/\s+/g,' ').slice(0,36) + '"'
    const min = size >= 24 || (size >= 14*96/72 && Number(style.fontWeight) >= 700) ? 3 : 4.5
    result.push({label, min, color:style.webkitTextFillColor || style.color, layers})
  }
  return result
}

// Premultiplied sRGB. Apply group opacity after painting the group's contents.
function pixel(css: string): number[] | undefined {
  const srgb = css.startsWith('color(srgb ')
  if (!srgb && !/^rgba?\(/.test(css)) return
  const [r,g,b,a=1] = css.slice(css.indexOf('(')+1,-1).replace(/^srgb /,'').split(/[, /]+/).map(Number)
  const channels = [r,g,b].map(c => c * (srgb ? 255 : 1))
  if (!channels.every(c => c >= 0 && c <= 255) || !(a >= 0 && a <= 1)) return
  return [...channels.map(c => c*a), a]
}

function over(top: number[], base: number[], opacity: number): number[] {
  return top.map((c,i) => (c + (1-top[3])*base[i]) * opacity)
}

function flatten(pixel: number[], host: number): string {
  return '#' + pixel.slice(0,3).map(c => Math.round(c + (1-pixel[3])*host).toString(16).padStart(2,'0')).join('')
}

function check({label, min, color, layers}: Sample): string {
  const manual = label + ' needs manual review (image, effect or unsupported color)'
  let ink = pixel(color), paper = [0,0,0,0]
  if (!ink) return manual
  for (const layer of layers) {
    if (layer.effect || (paper[3] < 1 && layer.image)) return manual
    const base = paper[3] < 1 ? pixel(layer.color) : [0,0,0,0]
    if (!base) return manual
    ink = over(ink, base, layer.opacity)
    paper = over(paper, base, layer.opacity)
  }
  const transparent = paper[3] < 1
  for (const host of transparent ? [24,255] : [255]) {
    const fg = flatten(ink,host), bg = flatten(paper,host)
    const ratio = contrast(fg,bg)
    if (ratio < min) {
      const suffix = transparent ? ' (transparent canvas on ' + (host === 24 ? '#181818' : '#ffffff') + ')' : ''
      return label + ' ' + fg + ' on ' + bg + ' contrast ' + ratio.toFixed(3) + ':1 < ' + min + ':1' + suffix
    }
  }
  return ''
}

export async function checkCanvas(page: View): Promise<string> {
  const failures = (await page.evaluate(samples)).map(check).filter(Boolean)
  return failures.length ? failureMessage(new Error(failures.join('\n'))) : ''
}
