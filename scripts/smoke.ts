// End-to-end smoke test in headless Chrome against the production build.
// Usage: npm run build && npm run smoke   (CHROME_PATH=... to override the browser)
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import puppeteer, { type Page } from 'puppeteer-core'

const PORT = 4179
const BASE = `http://localhost:${PORT}/`
const OUT = 'smoke-output'
const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean) as string[]

const chrome = CANDIDATES.find((p) => existsSync(p))
if (!chrome) throw new Error('Chrome introuvable : définir CHROME_PATH')
mkdirSync(OUT, { recursive: true })

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' })
await new Promise<void>((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('vite preview ne démarre pas')), 20000)
  server.stdout.on('data', (d: Buffer) => {
    if (d.toString().includes(String(PORT))) {
      clearTimeout(t)
      resolve()
    }
  })
})

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox'] })
const results: { name: string; ok: boolean; detail?: string }[] = []
const consoleErrors: string[] = []

async function step(name: string, fn: () => Promise<void>) {
  try {
    await fn()
    results.push({ name, ok: true })
    console.log(`  ✓ ${name}`)
  } catch (e) {
    results.push({ name, ok: false, detail: String(e) })
    console.log(`  ✗ ${name}\n      ${String(e).split('\n')[0]}`)
  }
}

const text = (page: Page) => page.evaluate(() => document.body.innerText)
async function expectText(page: Page, needle: string | RegExp, timeout = 5000) {
  const start = Date.now()
  for (;;) {
    const t = await text(page)
    if (typeof needle === 'string' ? t.includes(needle) : needle.test(t)) return
    if (Date.now() - start > timeout) throw new Error(`texte introuvable : ${needle}`)
    await new Promise((r) => setTimeout(r, 150))
  }
}
async function clickText(page: Page, selector: string, label: string | RegExp, nth = 0) {
  const handles = await page.$$(selector)
  const matches = []
  for (const h of handles) {
    const t = await h.evaluate((el) => (el as HTMLElement).innerText.trim())
    if (typeof label === 'string' ? t.includes(label) : label.test(t)) matches.push(h)
  }
  if (!matches[nth]) throw new Error(`élément introuvable : ${selector} « ${label} »`)
  await matches[nth].evaluate((el) => (el as HTMLElement).scrollIntoView({ block: 'center' }))
  await matches[nth].click()
}
async function typeInEditor(page: Page, index: number, code: string) {
  const editors = await page.$$('.cm-content')
  await editors[index].click()
  await page.keyboard.down('Control')
  await page.keyboard.press('KeyA')
  await page.keyboard.up('Control')
  await page.keyboard.press('Backspace')
  await page.keyboard.type(code)
}

try {
  const page = await browser.newPage()
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text())
  })
  page.on('pageerror', (e) => consoleErrors.push(String(e)))
  await page.setViewport({ width: 1280, height: 900 })

  console.log('Parcours de démonstration :')

  await step('Premier lancement : zéros et diagnostic recommandé', async () => {
    await page.goto(BASE, { waitUntil: 'networkidle0' })
    await expectText(page, 'Commence par le diagnostic')
    await expectText(page, '0 XP')
    await expectText(page, /0\s*\/ 3 stations/)
    await expectText(page, 'Aucune évaluation finale passée')
    await expectText(page, /0 jour d’affilée/)
    await page.screenshot({ path: `${OUT}/01-dashboard-vide.png`, fullPage: true })
  })

  await step('Navigation : aucun lien mort', async () => {
    for (const [hash, needle] of [
      ['#/parcours', 'Le parcours'],
      ['#/diagnostic', 'Diagnostic'],
      ['#/reglages', 'Ma progression'],
      ['#/station/recursivite', 'pas encore disponible'],
      ['#/nimporte-quoi', 'Page introuvable'],
    ]) {
      await page.goto(BASE + hash, { waitUntil: 'networkidle0' })
      await expectText(page, new RegExp(needle, 'i'))
    }
    await page.goto(BASE + '#/parcours', { waitUntil: 'networkidle0' })
    await page.screenshot({ path: `${OUT}/02-parcours.png`, fullPage: true })
    const hrefs = await page.$$eval('a[href^="#/"]', (as) => [...new Set(as.map((a) => a.getAttribute('href')!))])
    for (const h of hrefs) {
      await page.goto(BASE + h, { waitUntil: 'networkidle0' })
      const t = await text(page)
      if (t.includes('Page introuvable')) throw new Error(`lien mort ${h}`)
    }
  })

  await step('Clavier : le lien d’évitement est le premier élément focalisable', async () => {
    await page.goto(BASE, { waitUntil: 'networkidle0' })
    await page.keyboard.press('Tab')
    const label = await page.evaluate(() => (document.activeElement as HTMLElement)?.innerText)
    if (label !== 'Aller au contenu') throw new Error(`premier focus : ${label}`)
  })

  await step('Leçon : sections de lecture via « Continuer » (clavier)', async () => {
    await page.goto(BASE + '#/station/python-bases', { waitUntil: 'networkidle0' })
    await expectText(page, 'Objectifs')
    for (let i = 0; i < 6; i++) {
      const btn = await page.$$('button')
      let found = false
      for (const b of btn) {
        const t = await b.evaluate((el) => (el as HTMLElement).innerText)
        if (t.startsWith('Continuer')) {
          await b.focus()
          await page.keyboard.press('Enter')
          found = true
          break
        }
      }
      if (!found) throw new Error('bouton Continuer absent')
      await new Promise((r) => setTimeout(r, 150))
    }
    await expectText(page, '6/10 sections terminées')
  })

  await step('Exercice QCM guidé : réponse juste', async () => {
    await page.goto(BASE + '#/station/python-bases/guides', { waitUntil: 'networkidle0' })
    await clickText(page, 'label', 'None')
    await clickText(page, 'button', /^Valider$/)
    await expectText(page, 'Bonne réponse')
  })

  await step('Python : exercice de code testé (4/4)', async () => {
    await typeInEditor(page, 0, 'def carre(x): return x * x')
    await clickText(page, 'button', /^Tester$/)
    await expectText(page, '4 / 4 tests réussis', 60000)
    await page.screenshot({ path: `${OUT}/03-exercice-code.png`, fullPage: false })
  })

  await step('Python : boucle infinie interrompue, puis nouvelle exécution OK', async () => {
    await page.goto(BASE + '#/station/python-bases/atelier', { waitUntil: 'networkidle0' })
    await typeInEditor(page, 0, 'while True: pass')
    await clickText(page, 'button', /^Exécuter$/)
    await expectText(page, 'tourner sans fin', 15000)
    await typeInEditor(page, 0, 'print(6 * 7)')
    await clickText(page, 'button', /^Exécuter$/)
    await expectText(page, '42', 60000)
  })

  await step('Rechargement : progression conservée', async () => {
    await page.reload({ waitUntil: 'networkidle0' })
    await page.goto(BASE + '#/station/python-bases', { waitUntil: 'networkidle0' })
    await expectText(page, '7/10 sections terminées')
    await page.goto(BASE, { waitUntil: 'networkidle0' })
    await expectText(page, /1 jour d’affilée/)
  })

  await step('Leçon complète (solutions consultées + évaluation), puis rechargement', async () => {
    for (const sec of ['guides', 'defis']) {
      await page.goto(BASE + `#/station/python-bases/${sec}`, { waitUntil: 'networkidle0' })
      for (;;) {
        const before = (await page.$$('button')).length
        try {
          await clickText(page, 'button', 'Voir la solution')
        } catch {
          break
        }
        await clickText(page, 'button', 'Oui, afficher')
        await new Promise((r) => setTimeout(r, 100))
        if ((await page.$$('button')).length === before) break
      }
    }
    await page.goto(BASE + '#/station/python-bases/evaluation', { waitUntil: 'networkidle0' })
    const count = (await page.$$('article')).length
    for (let i = 0; i < count; i++) {
      const card = (await page.$$('article'))[i]
      await card.evaluate((el) => el.scrollIntoView({ block: 'center' }))
      const radio = await card.$('input[type=radio]')
      const code = await card.$('.cm-content')
      if (radio) await radio.click()
      else if (!code) await (await card.$('input'))!.type('3')
      for (const b of await card.$$('button')) {
        const t = await b.evaluate((el) => (el as HTMLElement).innerText.trim())
        if (t === 'Valider' || t === 'Valider ma réponse') {
          await b.click()
          break
        }
      }
      await new Promise((r) => setTimeout(r, code ? 2000 : 250))
    }
    await expectText(page, 'Résultat de l’évaluation', 30000)
    await page.goto(BASE + '#/station/python-bases/objectifs', { waitUntil: 'networkidle0' })
    await expectText(page, '10/10 sections terminées')
    await page.reload({ waitUntil: 'networkidle0' })
    await expectText(page, 'station terminée')
    await page.goto(BASE, { waitUntil: 'networkidle0' })
    await expectText(page, /1\s*\/ 3 stations/)
    await expectText(page, 'solution consultée')
  })

  await step('Diagnostic : terminé → rapport, XP une fois, recommandation mise à jour', async () => {
    await page.goto(BASE + '#/diagnostic', { waitUntil: 'networkidle0' })
    await clickText(page, 'label', '3 et 2')
    await clickText(page, 'label', 'Je ne sais pas', 1)
    await clickText(page, 'button', 'Terminer le diagnostic')
    await clickText(page, 'button', 'Oui, terminer')
    await expectText(page, 'Bilan par notion')
    await expectText(page, 'À consolider')
    await page.screenshot({ path: `${OUT}/04-diagnostic-rapport.png`, fullPage: true })
    await page.goto(BASE, { waitUntil: 'networkidle0' })
    const t = await text(page)
    if (t.includes('Commence par le diagnostic')) throw new Error('la recommandation n’a pas changé')
    await expectText(page, 'Recommandé par ton diagnostic')
  })

  await step('Export / import : aller-retour', async () => {
    await page.goto(BASE + '#/reglages', { waitUntil: 'networkidle0' })
    const exported = await page.evaluate(() => localStorage.getItem('nsi-parcours/progress'))
    if (!exported || !exported.includes('"version":1')) throw new Error('rien en localStorage')
    await page.type('textarea', JSON.stringify({ app: 'nsi-parcours', exportedAt: 'x', progress: JSON.parse(exported) }))
    await clickText(page, 'button', 'Vérifier et importer')
    await clickText(page, 'button', /^Remplacer$/)
    await expectText(page, 'Progression importée')
  })

  await step('Mobile 375 px : pas de défilement horizontal', async () => {
    const m = await browser.newPage()
    await m.setViewport({ width: 375, height: 800, isMobile: true, hasTouch: true })
    for (const [hash, name] of [
      ['', 'mobile-dashboard'],
      ['#/parcours', 'mobile-parcours'],
      ['#/station/recherche-tri/visuels', 'mobile-visuels'],
      ['#/station/python-bases/guides', 'mobile-guides'],
      ['#/diagnostic', 'mobile-diagnostic'],
    ]) {
      await m.goto(BASE + hash, { waitUntil: 'networkidle0' })
      const w = await m.evaluate(() => document.documentElement.scrollWidth)
      await m.screenshot({ path: `${OUT}/05-${name}.png`, fullPage: true })
      if (w > 375) throw new Error(`${hash || '/'} : largeur ${w}px`)
    }
    await m.close()
  })

  if (consoleErrors.length) {
    results.push({ name: 'Console sans erreur', ok: false, detail: consoleErrors.join('\n') })
    console.log(`  ✗ Console : ${consoleErrors.length} erreur(s)\n      ${consoleErrors.slice(0, 5).join('\n      ')}`)
  } else {
    console.log('  ✓ Console sans erreur')
  }
} finally {
  await browser.close()
  server.kill()
}

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} étapes réussies. Captures dans ${OUT}/`)
if (failed.length) process.exit(1)
