import {failureMessage} from './context.mts'

type View = {evaluate<T>(inspect: () => T): Promise<T>}

// Opt in only on routes intended for public search. Inspect the settled DOM.
function inspect(): string[] {
  const issues: string[] = []
  if (!document.title.trim()) issues.push('Missing or empty title')
  const descriptions = document.head.querySelectorAll<HTMLMetaElement>('meta[name="description" i]')
  if (![...descriptions].some(meta => meta.content.trim())) issues.push('Missing or empty meta description')

  const headings = document.querySelectorAll<HTMLElement>('h1, [role="heading"][aria-level="1"]')
  const named = [...headings].some(el => {
    if (!el.checkVisibility({visibilityProperty:true,opacityProperty:true}) || el.closest('[aria-hidden="true" i]')) return false
    if (el.innerText?.trim() || el.getAttribute('aria-label')?.trim()) return true
    const ids = el.getAttribute('aria-labelledby')?.trim().split(/\s+/)
    if (ids?.some(id => document.getElementById(id)?.textContent?.trim())) return true
    return [...el.querySelectorAll<HTMLImageElement>('img[alt]')].some(img => img.alt.trim() && img.checkVisibility())
  })
  if (!named) issues.push('Missing or empty main heading (h1 or level 1)')
  const missing = document.querySelectorAll('img:not([alt])').length
  if (missing) issues.push('Images missing alt: '+missing)

  const robots = document.querySelectorAll<HTMLMetaElement>('meta[name="robots" i]')
  const blocks = (meta:HTMLMetaElement) => meta.content.toLowerCase().replace(/:\s+/g,':')
    .split(/[,\s]+/).some(token => token === 'noindex' || token === 'none')
  if ([...robots].some(blocks)) {
    issues.push('Robots blocks indexing (noindex or none)')
  }
  const links = document.querySelectorAll<HTMLLinkElement>('link[rel~="canonical" i]')
  if (links.length > 1) issues.push('Duplicate canonical links')
  for (const link of links) {
    const href = link.getAttribute('href')?.trim()
    const url = href && URL.parse(href, document.baseURI)
    if (!url || !/^https?:$/.test(url.protocol)) {
      issues.push('Invalid canonical URL')
      break
    }
  }
  let block = 0
  for (const script of document.scripts) {
    if (script.type.split(';')[0].trim().toLowerCase() !== 'application/ld+json') continue
    block++
    try { JSON.parse(script.text) }
    catch { issues.push('Invalid JSON-LD in block '+block) }
  }
  return issues
}

export async function checkPublicPage(page: View): Promise<string> {
  const issues = await page.evaluate(inspect)
  return issues.length ? failureMessage(new Error(issues.join('\n'))) : ''
}
