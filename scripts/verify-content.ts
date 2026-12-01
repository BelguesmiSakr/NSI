// Content verification (quality gate): structural checks + every code exercise's
// solution must pass all its tests and its starter must fail at least one.
// Run: npm run verify:content
import type { Block, CodeExercise, Exercise, Lesson } from '../src/domain/types.ts'
import { LESSONS } from '../src/content/index.ts'
import { DIAGNOSTIC_QUESTIONS } from '../src/content/diagnostic.ts'
import { STATIONS } from '../src/content/registry.ts'
import { isVisualId } from '../src/visuals/ids.ts'
import { isIconName } from '../src/content/icons.ts'
import { NodePython } from './py-node.ts'

const errors: string[] = []
const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`)

function checkBlocks(where: string, blocks: Block[]) {
  if (blocks.length === 0) err(where, 'section vide')
  for (const b of blocks) {
    if (b.t === 'visual' && !isVisualId(b.id)) err(where, `visuel inconnu "${b.id}"`)
    if ((b.t === 'p' || b.t === 'h' || b.t === 'callout') && !b.text.trim()) err(where, 'bloc de texte vide')
    if (b.t === 'list' && b.items.length === 0) err(where, 'liste vide')
    if (b.t === 'table' && b.rows.some((r) => r.length !== b.head.length)) err(where, 'ligne de tableau de mauvaise taille')
    const icons: (string | undefined)[] = []
    if (b.t === 'cards') {
      if (b.items.length === 0) err(where, 'cartes vides')
      for (const c of b.items) {
        icons.push(c.icon)
        if (!c.icon && !c.letter) err(where, `carte "${c.title}" sans icône ni lettre`)
      }
    }
    if (b.t === 'versus') icons.push(b.left.icon, b.right.icon)
    if (b.t === 'flow') {
      if (b.steps.length < 2) err(where, 'flux de moins de deux étapes')
      icons.push(...b.steps.map((s) => s.icon))
    }
    if (b.t === 'mapping' && b.rows.length === 0) err(where, 'correspondance vide')
    if (b.t === 'timeline' && b.items.length === 0) err(where, 'frise vide')
    if (b.t === 'key' && !b.text.trim()) err(where, 'idée clé vide')
    for (const ic of icons) if (ic !== undefined && !isIconName(ic)) err(where, `icône inconnue "${ic}"`)
  }
}

function checkExercise(where: string, ex: Exercise, ids: Set<string>) {
  const w = `${where}/${ex.id}`
  if (ids.has(ex.id)) err(w, 'identifiant en double')
  ids.add(ex.id)
  if (!/^[a-z0-9-]+$/.test(ex.id)) err(w, 'identifiant invalide (a-z, 0-9, -)')
  if (!ex.title.trim()) err(w, 'titre vide')
  if (!ex.prompt.trim()) err(w, 'énoncé vide')
  if (!ex.explanation.trim()) err(w, 'explication manquante')
  if (ex.tags.length === 0) err(w, 'aucun tag')
  if (ex.kind === 'qcm') {
    if (ex.options.length < 2) err(w, 'moins de deux options')
    if (!Number.isInteger(ex.answer) || ex.answer < 0 || ex.answer >= ex.options.length) err(w, `réponse ${ex.answer} hors limites`)
    if (new Set(ex.options).size !== ex.options.length) err(w, 'options en double')
  }
  if (ex.kind === 'order') {
    if (ex.items.length < 2) err(w, 'moins de deux étiquettes')
    if (new Set(ex.items).size !== ex.items.length) err(w, 'étiquettes en double')
  }
  if (ex.kind === 'match') {
    if (ex.pairs.length < 2) err(w, 'moins de deux paires')
    if (new Set(ex.pairs.map((p) => p[0])).size !== ex.pairs.length) err(w, 'éléments de gauche en double')
    if (new Set(ex.pairs.map((p) => p[1])).size !== ex.pairs.length) err(w, 'éléments de droite en double')
  }
  if (ex.kind === 'sort') {
    if (ex.boxes.length < 2) err(w, 'moins de deux boîtes')
    if (ex.items.length < 2) err(w, 'moins de deux étiquettes')
    if (new Set(ex.items.map((i) => i.text)).size !== ex.items.length) err(w, 'étiquettes en double')
    if (ex.items.some((i) => !Number.isInteger(i.box) || i.box < 0 || i.box >= ex.boxes.length)) err(w, 'boîte hors limites')
    if (ex.boxes.some((_, b) => !ex.items.some((i) => i.box === b))) err(w, 'une boîte ne reçoit aucune étiquette')
  }
  if (ex.kind === 'short' &&ex.accept.filter((a) => a.trim()).length === 0) err(w, 'aucune réponse acceptée')
  if (ex.kind === 'code') {
    if (ex.tests.length === 0) err(w, 'aucun test')
    if (!ex.solution.trim()) err(w, 'solution vide')
    for (const t of ex.tests) {
      if (!t.label.trim() || !t.expr.trim()) err(w, 'test sans libellé ou sans expression')
      if (t.expected === undefined && t.raises === undefined) err(w, `test "${t.label}" sans expected ni raises`)
    }
  }
}

function checkLesson(l: Lesson) {
  const w = `leçon ${l.id}`
  if (!STATIONS.some((s) => s.id === l.id)) err(w, 'absente du registre des stations')
  if (l.objectives.length === 0) err(w, 'objectifs vides')
  checkBlocks(`${w}/introduction`, l.intro)
  checkBlocks(`${w}/cours`, l.course)
  checkBlocks(`${w}/visuels`, l.visuals)
  if (l.definitions.length === 0) err(w, 'définitions vides')
  if (l.retenir.length === 0) err(w, 'à retenir vide')
  if (l.guided.length === 0) err(w, 'exercices guidés vides')
  if (l.challenges.length === 0) err(w, 'défis vides')
  if (l.assessment.length === 0) err(w, 'évaluation vide')
  if (!l.playground.starter.trim()) err(w, 'atelier sans code de départ')
  const ids = new Set<string>()
  for (const ex of [...l.guided, ...l.challenges, ...l.assessment]) checkExercise(w, ex, ids)
}

const codeJobs: { where: string; ex: CodeExercise }[] = []

for (const l of Object.values(LESSONS)) {
  checkLesson(l)
  for (const ex of [...l.guided, ...l.challenges, ...l.assessment]) {
    if (ex.kind === 'code') codeJobs.push({ where: `leçon ${l.id}/${ex.id}`, ex })
  }
}
{
  const ids = new Set<string>()
  for (const ex of DIAGNOSTIC_QUESTIONS) {
    checkExercise('diagnostic', ex, ids)
    if (ex.kind === 'code') codeJobs.push({ where: `diagnostic/${ex.id}`, ex })
    for (const tag of ex.tags) if (tag !== 'representation' && !STATIONS.some((s) => s.id === tag)) err(`diagnostic/${ex.id}`, `tag "${tag}" ne correspond à aucune station`)
  }
}

const stationIds = STATIONS.map((s) => s.id)
if (new Set(stationIds).size !== stationIds.length) err('registre', 'identifiants de station en double')

console.log(`Vérification de ${Object.keys(LESSONS).length} leçons, ${DIAGNOSTIC_QUESTIONS.length} questions de diagnostic, ${codeJobs.length} exercices de code…`)

const py = new NodePython(5000)
let checked = 0
for (const { where, ex } of codeJobs) {
  const sol = await py.run(ex.solution, ex.tests)
  if (sol.timeout) err(where, 'la solution dépasse le délai')
  else if (sol.error) err(where, `la solution lève ${sol.error.type}: ${sol.error.message}`)
  else {
    const failed = sol.tests.filter((t) => !t.ok)
    for (const f of failed) err(where, `la solution échoue au test "${f.label}" (obtenu ${f.got ?? f.error}, attendu ${f.expected})`)
  }
  const st = await py.run(ex.starter, ex.tests)
  const starterFails = st.timeout || !!st.error || st.tests.some((t) => !t.ok)
  if (!starterFails) err(where, 'le code de départ passe déjà tous les tests (exercice trivial)')
  checked++
  process.stdout.write(`  ${st.timeout ? '⏱' : '✓'} ${where}\n`)
}
await py.close()

if (errors.length > 0) {
  console.error(`\n${errors.length} erreur(s) :`)
  for (const e of errors) console.error(`  ✗ ${e}`)
  process.exit(1)
}
console.log(`\nContenu valide : ${checked} exercices de code vérifiés (solutions exécutées, codes de départ en échec).`)
