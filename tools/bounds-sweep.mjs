/* Bounds sweep (DESIGN.md rule 1): every figure at frame/slider extremes on
   desktop + 320px, collecting canvas text overflow and label collisions via
   the kernel ?bounds=1 collector. Needs a built dist served locally and
   Playwright (resolved from ~/node_modules, same as verify_site).
   Usage: BOUNDS_BASE_URL=http://127.0.0.1:4241 npm run check:bounds [out.json] */
import { createRequire } from 'module'
import fs from 'node:fs'
import path from 'node:path'
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.HOME + '/node_modules/playwright')

const BASE = process.env.BOUNDS_BASE_URL || 'http://127.0.0.1:4241'
const VIEWPORTS = [
  { label: 'desktop1280', width: 1280, height: 900 },
  { label: 'mobile320', width: 320, height: 760 },
]

const launchBrowser = async () => {
  try {
    return await chromium.launch()
  } catch {
    const cacheDir = `${process.env.HOME}/.cache/ms-playwright`
    const builds = fs.readdirSync(cacheDir).filter((d) => d.startsWith('chromium_headless_shell-')).sort()
    const newest = builds[builds.length - 1]
    return chromium.launch({
      executablePath: `${cacheDir}/${newest}/chrome-headless-shell-linux64/chrome-headless-shell`,
    })
  }
}
const browser = await launchBrowser()

/* Routes come from the deployed index (every article link), so the sweep is
   project-agnostic. Override with BOUNDS_SLUGS="slug-a slug-b". */
const discoverSlugs = async () => {
  if (process.env.BOUNDS_SLUGS) return process.env.BOUNDS_SLUGS.split(/\s+/).filter(Boolean)
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  const hrefs = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#/"]')].map((a) => a.getAttribute('href').slice(2)),
  )
  await page.close()
  return [...new Set(hrefs.filter(Boolean))]
}
const SLUGS = await discoverSlugs()
console.log(`routes: ${SLUGS.length} (${SLUGS.map((s) => s.slice(0, 12)).join(', ')})`)
const violations = []

function overlapsOf(texts) {
  const seen = new Map()
  for (const t of texts) seen.set(`${t.text}|${t.left}|${t.top}|${t.right}|${t.bottom}`, t)
  const uniq = [...seen.values()]
  const out = []
  for (let i = 0; i < uniq.length; i++) {
    for (let j = i + 1; j < uniq.length; j++) {
      const a = uniq[i], b = uniq[j]
      const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      const iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      if (ix > 2 && iy > 2) out.push({ a: a.text, b: b.text, ix, iy })
    }
  }
  return out
}

for (const vp of VIEWPORTS) {
  for (const slug of SLUGS) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } })
    const errs = []
    page.on('pageerror', (e) => errs.push(String(e).slice(0, 140)))
    await page.goto(`${BASE}/?bounds=1#/${slug}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(900)
    const domOverflow = await page.evaluate(
      () => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }),
    )
    if (domOverflow.sw > domOverflow.iw + 1) {
      violations.push({ route: slug, vp: vp.label, fig: '-', config: 'dom', kind: 'dom-overflow', detail: `scrollWidth ${domOverflow.sw} > innerWidth ${domOverflow.iw}` })
    }
    const figCount = await page.locator('figure-view').count()
    for (let f = 0; f < figCount; f++) {
      const fig = page.locator('figure-view').nth(f)
      const canvas = fig.locator('canvas').first()
      if ((await canvas.count()) === 0) continue
      await fig.scrollIntoViewIfNeeded()
      await page.waitForTimeout(350)
      const sliders = fig.locator('input[type="range"]')
      const sCount = await sliders.count()
      const ranges = []
      for (let sIdx = 0; sIdx < sCount; sIdx++) {
        ranges.push(await sliders.nth(sIdx).evaluate((el) => ({ min: Number(el.min), max: Number(el.max) })))
      }
      const setAll = async (mode) => {
        for (let sIdx = 0; sIdx < sCount; sIdx++) {
          await sliders.nth(sIdx).evaluate((el, m) => {
            const min = Number(el.min), max = Number(el.max)
            el.value = String(m === 'min' ? min : m === 'max' ? max : (min + max) / 2)
            el.dispatchEvent(new Event('input', { bubbles: true }))
          }, mode)
        }
      }
      const read = async (config) => {
        await page.waitForTimeout(320)
        const data = await canvas.evaluate((el) => ({
          ov: (el.__figureOverflow || []).slice(0, 4),
          texts: (el.__figureTexts || []).slice(0, 80),
        }))
        for (const o of data.ov) {
          violations.push({ route: slug, vp: vp.label, fig: f, config, kind: 'text-overflow', detail: `"${o.text}" [${o.left},${o.top}]-${o.right},${o.bottom} canvas ${o.canvas.w}x${o.canvas.h}` })
        }
        for (const ov of overlapsOf(data.texts)) {
          violations.push({ route: slug, vp: vp.label, fig: f, config, kind: 'label-overlap', detail: `"${ov.a}" x "${ov.b}" (${ov.ix}x${ov.iy}px)` })
        }
      }
      await read('initial')
      const nextBtn = fig.locator('button[aria-label="Next frame"]')
      if ((await nextBtn.count()) > 0) {
        for (let step = 0; step < 2; step++) {
          const btn = nextBtn.first()
          if (!(await btn.isEnabled().catch(() => false))) break
          await btn.click({ timeout: 3000 }).catch(() => {})
          await read(`frame${step + 1}`)
        }
      }
      if (sCount > 0) {
        await setAll('min'); await read('all-min')
        await setAll('max'); await read('all-max')
        await setAll('mid'); await read('all-mid')
      }
    }
    if (errs.length) console.log(`PAGEERR ${slug} ${vp.label}: ${errs.slice(0, 2).join(' | ')}`)
    await page.close()
  }
  console.log(`done ${vp.label}: ${violations.length} violations so far`)
}

await browser.close()
const outFile = process.argv[2] || 'bounds-results.json'
fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true })
fs.writeFileSync(outFile, JSON.stringify(violations, null, 1))
console.log(`TOTAL violations: ${violations.length}`)
const byKind = {}
for (const v of violations) byKind[v.kind] = (byKind[v.kind] || 0) + 1
console.log('byKind', byKind)
const byRoute = {}
for (const v of violations) byRoute[v.route] = (byRoute[v.route] || 0) + 1
console.log('byRoute', byRoute)
