# NSI Terminale Learning Platform — Build Brief for Claude Code

Put this file at the repo root as `PLAN.md`. Put the source documents in `docs/sources/` (programme annexes Terminale and Première, the three 2026 practical-exam subjects, the ChatGPT plan, the design screenshot).

You are building an interactive learning platform for **one French Terminale NSI student**, tutored by **Sakr** (software developer). Work progressively, in the releases below. Do not build ahead of the current release. Make sensible decisions yourself; ask only when something truly blocks you.

---

## 0. How to work

1. Inspect the repo first (expected: empty). Create a task list. Commit at the end of each phase.
2. At the end of each phase report: what works, what remains, how to run it, what to verify manually.
3. UI language: **French**. Code identifiers in English, except exercise code that mirrors the French exam style (`est_bissextile`, `salaire_moyen_condition`).
4. **Never display fabricated data**: no invented scores, learners, ratings, leaderboards or progress. Every number is computed from real stored events. Empty states are honest ("Aucune activité pour l'instant").
5. Content accuracy matters more than volume. Every exercise needs a reference solution that is **executed** against its tests (section 7). Curriculum claims must follow the official annexe in `docs/sources/`.
6. Keep it simple. No backend, no auth, no state library beyond React.

---

## 1. Context and constraints

- Student: Terminale NSI, preparing the 2027 baccalauréat. Exam format (session 2027): written 3h30, three independent exercises, coefficient 0.75; practical 1h on a computer with a dialogue with the examiner, coefficient 0.25.
- Tutoring: first session **remote on Wed 25 Nov 2026** (no platform yet). Then **one 90-minute session per week at the student's home**. Between sessions the student works alone on the platform (about 2 × 30-45 min).
- Hosting: **Netlify, static build** (personal account). Progress lives in the student's browser; the tutor receives it by export (section 6).
- Exam dates for 2027 are unknown. Do not hard-code any.
- The student is probably a minor: store **no personal data server-side**; do not hard-code his name anywhere in the repo.
- Design inspiration: `docs/sources/design-reference.png` (a dark learning platform with a vertical path). Take the spirit, do not copy it.

---

## 2. Product vision

The student opens the platform and feels they enter a learning adventure: a vertical journey of **stations** grouped into **étapes**, each station a lesson with exercises, a Python editor, challenges and a final assessment. The tutor (Sakr) can see progress, review mistakes, comment, flag topics, and reorder the path.

Look and feel:
- Deep navy background, modern cards, thin borders, subtle animation, clear typography, elegant progress indicators.
- Desktop: central spine with **alternating left/right station cards**, étape headers ("ÉTAPE 2 · Programmation") with a status chip, round checkpoints on the spine (green check when done). Mobile: single column, spine on the left.
- Professional coding-platform feel, not childish.
- Gamification, restrained: XP, streak, milestones per étape, completion celebration. All from real events.
- Accessibility: keyboard navigation, visible focus, semantic HTML, screen-reader labels, status never conveyed by colour alone, `prefers-reduced-motion` respected, contrast ≥ 4.5:1.

---

## 3. Curriculum (source of truth: official annexe)

Tags: **T** official Terminale, **P** Première prerequisite (still examinable), **C** complementary. "Session" = default tutoring session (plan may change after the diagnostic).

| Étape | Station id | Title | Tag | Session |
|---|---|---|---|---|
| 0 Départ | `diagnostic` | Échauffement : mini-jeux (not graded) | C | 1 |
| 1 Fondations | `python-bases` | Python (1) : fonctions, conditions, boucles | P | 1 |
| 1 | `python-tests` | Python (2) : spécifier, tester, déboguer | P | autonomie |
| 1 | `tables-dicts` | Tuples, dictionnaires et tables | P/T | 2 |
| 1 | `recherche-tri` | Recherche, tri et complexité | P | 2 |
| 2 Programmation | `recursivite` | Récursivité | T | 3 |
| 2 | `modularite-poo` | Modularité, classes et paradigmes | T | 4 |
| 2 | `mise-au-point` | Mise au point et gestion des bugs | T | self-study |
| 2 | `calculabilite` | Calculabilité et décidabilité | T | 13 |
| 3 Structures | `piles-files` | Piles et files, interface vs implémentation | T | 5 |
| 3 | `listes-chainees` | Listes chaînées | T | 5 |
| 3 | `arbres` | Arbres binaires | T | 6 |
| 3 | `abr` | Arbres binaires de recherche | T | 6 |
| 3 | `graphes` | Graphes : modélisation et représentations | T | 7 |
| 4 Algorithmique | `parcours-graphes` | Parcours de graphes, cycles, chemins | T | 7 |
| 4 | `diviser-regner` | Diviser pour régner | T | 8 |
| 4 | `prog-dynamique` | Programmation dynamique | T | 9 |
| 4 | `recherche-textuelle` | Recherche textuelle (Boyer-Moore) | T | 14 |
| 5 Données | `modele-relationnel` | Modèle relationnel et SGBD | T | 10 |
| 5 | `sql-bases` | SQL : SELECT, WHERE, ORDER BY, DISTINCT, agrégats | T | 10 |
| 5 | `sql-jointures` | SQL : JOIN, INSERT, UPDATE, DELETE | T | 11 |
| 6 Systèmes | `architecture` | Architecture, systèmes sur puce | P/T | 12 |
| 6 | `os-processus` | Processus et interblocage | T | 12 |
| 6 | `reseaux` | Paquets, TCP, bit alterné | P/T | 12 |
| 6 | `routage` | Routage RIP / OSPF | T | 12 |
| 6 | `securisation` | Chiffrement symétrique/asymétrique, HTTPS | T | 13 |
| 7 Bac | `pratique-bac` | Simulateur d'épreuve pratique | C | 14+ |
| 7 | `ecrit-bac` | Épreuve écrite et révisions | C | 15+ |

Programme limits to respect (from the annexe):
- SQL: SELECT, FROM, WHERE, JOIN, UPDATE, INSERT, DELETE; DISTINCT, ORDER BY and aggregate functions are allowed **without** GROUP BY / HAVING.
- Routing: tables are given; RIP counts hops, OSPF counts costs. SSL negotiation is out of scope.
- Objects: classes, attributes, methods only (no polymorphism or inheritance required).
- Boyer-Moore: cost analysis cannot be required.
- Not named in the programme text (optional enrichment at most): Dijkstra, UDP, IP addressing, authentication and passwords, general data protection.
- **Histoire de l'informatique** is transversal: a "repère historique" box inside lessons and a timeline in the revision centre, not separate stations.
- Stations without content yet appear on the path as **"Bientôt"** and are not openable. Never show fake content.

---

## 4. Station / lesson model

Each station opens a **lesson workspace** with these ten sections, navigable at any time without losing progress:

1. **Objectifs** 2. **Introduction** (simple explanation, real-world analogy) 3. **Cours** 4. **Définitions** 5. **À retenir** 6. **Exemples visuels** (diagrams, algorithm steppers) 7. **Exercices guidés** (progressive, with hints and explanations) 8. **Atelier Python** (editor + run) 9. **Défis** (harder, Bac-style, including debug tasks) 10. **Évaluation finale** (score + weak-topic breakdown).

Completion rules (computed, not manual):
- Reading sections (1-6): marked done when the student clicks "Continuer".
- Guided exercises and challenges: done when every exercise is solved **or** the solution was revealed (revealed ones go to "à revoir", no XP).
- Atelier: done after at least one run. Assessment: done when every question was attempted; the score is shown and retries allowed.
- Station completed when all ten sections are done. Completed stations stay revisitable.

XP (flat, small): section 5, exercise 10, code exercise 15, station 50, diagnostic 20. Level = every 200 XP. Streak = consecutive days with at least one real event.

### Data schema (TypeScript, erasable-syntax-only friendly)
Lessons are **typed data files**, not JSX. Use these shapes (adapt names if needed, keep the content):

```ts
type Block =
  | {t:'p', text} | {t:'h', text} | {t:'list', items} | {t:'code', code, caption?}
  | {t:'callout', tone:'info'|'tip'|'warn', title?, text} | {t:'table', head, rows}
  | {t:'visual', id, caption?}
interface Lesson { id; objectives; intro: Block[]; course: Block[]; definitions: {term,def}[];
  retenir: string[]; visuals: Block[]; guided: Exercise[]; playground: {starter, ideas[]};
  challenges: Exercise[]; assessment: Exercise[]; history?: string }
type Exercise = QCM | Short | Code | Order | Match | Sort
// common: id, title, prompt, tags[], hints?[], explanation
// QCM: options[], answer:number   Short: accept:string[]
// Order: items[] (correct order, mono?)   Match: pairs[[left,right]]   Sort: boxes[], items[{text, box}]
// Code: starter, solution, debug?:boolean, tests: {label, setup?, expr, expected? , raises?}[]
```
Inline markup in text: `` `code` `` and `**bold**`. Station metadata (title, étape, tag, session, programme reference, estimated minutes) lives in a separate registry so the tutor can reorder or hide stations later.

---

## 5. Technical decisions (already made)

- **Stack**: Vite + React + TypeScript + Tailwind CSS v4 + Lucide icons + React Router in **HashRouter** mode (static hosting, no rewrite rules). Fonts: Inter and JetBrains Mono, self-hosted via fontsource. Follow the tsconfig the Vite template generates (it may enforce `erasableSyntaxOnly` and `verbatimModuleSyntax`: no enums, use `import type`).
- **Design tokens** in one `@theme` block: navy-950 `#070d1a`, navy-900 `#0b1324`, navy-800 `#111c33`, navy-700 `#1a2744`, line `#263554`, fg `#e6edf7`, muted `#9aaac4`, signal (cyan) `#22d3ee`, violet `#a78bfa`, xp `#fbbf24`, ok `#34d399`, bad `#fb7185`, warn `#fb923c`. Verify contrast.
- **Python**: Pyodide in a **module Web Worker**, **self-hosted** (copy `pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm`, `python_stdlib.zip`, `pyodide-lock.json` from `node_modules/pyodide` into `public/pyodide` via a script run before dev/build; gitignore that folder). In the worker, `await import(/* @vite-ignore */ indexURL + 'pyodide.mjs')`, then `loadPyodide({indexURL})`. Build `indexURL` from `document.baseURI` on the main thread and pass it to the worker.
- **Runaway code**: per-run timeout (about 5 s). On timeout, **terminate the worker and recreate it**. No SharedArrayBuffer, no COOP/COEP headers needed. Show a friendly message ("Ton programme semble tourner sans fin : vérifie ta condition d'arrêt").
- `input()` is not supported: say so in the playground help.
- Capture stdout/stderr. Translate common Python errors into short French hints (NameError, TypeError, IndexError, KeyError, SyntaxError, IndentationError, RecursionError, ZeroDivisionError), always keeping the original traceback visible.
- **Editor**: CodeMirror 6 (`@codemirror/lang-python`), dark theme from tokens, 4-space indent, usable on mobile.
- **Grader**: run student code in a fresh namespace, then for each test run optional `setup`, evaluate `expr`, compare with `expected` using `==` (or require the named exception for `raises`). Report per test: label, pass/fail, got vs expected. Show only the first 3 failures. Reveal the solution only after 2 failed attempts or on explicit request ("Voir la solution", marks the exercise as revealed).
- **Persistence**: `ProgressRepository` interface with a localStorage implementation, versioned JSON (`version: 1`), tolerant parsing, in-memory fallback if storage is blocked. All progress changes go through one pure reducer that is unit-tested.
- **Export/Import**: Settings page with "Exporter ma progression" (download JSON and copy) and "Importer". This is how the tutor receives progress until a backend exists. Also "Réinitialiser" with confirmation.
- **Netlify**: add `netlify.toml` (`command = "npm run build"`, `publish = "dist"`). `base: './'` in Vite. No server code.
- **Tests**: Vitest for pure logic; content verification script (section 7); a smoke test with headless Chrome via `puppeteer-core` for the main flows is a bonus.

---

## 6. Releases

### Release A — "Foundation + Session 1" (target: deployed before Wed 2 Dec; the diagnostic page ready earlier if possible)
Scope: Phases 1 to 4 reduced to what sessions 1 and 2 need.

**A1. Foundation**
- Scaffold, tokens, app shell (top nav: Tableau de bord, Parcours, Diagnostic, Réglages; skip link; landmarks), routes, domain types, progress reducer, repository, curriculum registry (all 26 stations; only built ones openable).
- Acceptance: `npm run build` passes, reducer tests pass, no dead links in the navigation.

**A2. Dashboard + path**
- Dashboard: overall progress (completed stations of available stations), current station with "Continuer", next recommended activity (diagnostic first if not done; else the first station flagged weak, else the next in order), XP and level, streak, completed lessons, recent scores (real assessment results), revision recommendations (weak diagnostic tags, revealed or repeatedly failed exercises), current learning objectives. Honest empty states.
- Path: étape headers with status chip and progress, alternating cards on desktop, single column on mobile, card = title, origin tag (Programme Terminale / Prérequis Première / Complément), estimated time, session number, sections done (e.g. 4/10), status (À faire / En cours / Terminé / À réviser / Bientôt), real XP earned.
- Acceptance: with zero data it shows 0 everywhere and recommends the diagnostic.

**A3. Lesson workspace + exercise engine + Python**
- Section navigator (sticky, keyboard accessible, shows done state), previous/next, resume at last visited section.
- Exercise cards: QCM (immediate feedback + explanation), short answer, code (editor, Run/Tester, per-test results, hints one at a time, solution after rules above).
- Visuals as small React components driven by data: **trace stepper** (code lines + variable table, step forward/back, used for a sum loop and a leap-year decision), **table ↔ list-of-dicts view**, **array stepper** (linear search, binary search, insertion sort, selection sort with editable input and a caption per step; frame generators are pure functions with unit tests), **growth chart** (n, n log n, n² with a slider).
- Acceptance: a student can complete a whole lesson, reload the page, and find progress intact.

**A4. Diagnostic** (remplacé le 30 nov. 2026 par l’**Échauffement**, voir §10)
- Page `/diagnostic`: about 20 QCM with an automatic **"Je ne sais pas"** option (counts as unknown, not wrong) plus 3 short code tasks (`est_pair`, `somme_positifs`, and a debug task `maximum` whose starter wrongly starts from 0 and fails on negative lists). Answers saved as the student goes; a final report by tag (correct / wrong / unknown), "à consolider" below 60% correct, and recommended stations in teaching order.
- QCM topics (one or two questions each): integer division and modulo; function without `return` gives `None`; `range` bounds; float equality (`0.1 + 0.2 == 0.3`); missing dict key (`KeyError`); tuple immutability; linear-search cost; binary search needs a sorted array; a small recursive factorial; missing base case; pile LIFO; file FIFO; ABR infix traversal order; symmetric adjacency matrix of an undirected graph; which SQL clause filters rows; role of a foreign key; TCP acknowledgements / RIP counts hops; what a process is; public vs private key; binary to decimal.
- Acceptance: completing it awards the diagnostic XP once, shows the report, and the dashboard recommendation changes accordingly. Retaking is possible.

**A5. Content for sessions 1 and 2** (French, exam-oriented, concise, accessible). Three lessons, each complete across all ten sections:

1. `python-bases` — objectives: write functions with parameters and return values; conditions and loops; spec in a docstring; preconditions with `assert`; write meaningful tests including edge cases; spot classic bugs. Analogy: a recipe (inputs, steps, result). Course: `def`/`return` vs `print`, booleans and conditions, `for`/`while`, lists, specification (docstring, pré/postconditions), `assert`, test sets, typical bugs from the programme list (typing, unwanted side effects, array overflow, non-exhaustive conditionals, float comparison, naming). Visuals: trace of a sum loop; trace of a leap-year decision. Guided: print vs return (QCM), `carre`, `est_pair`, `mention(note)` (exhaustive conditional), `somme_liste`, float equality (QCM). Challenges: `maximum` with an `assert` for empty list (test uses `raises`), debug `moyenne` (off-by-one), `compter_voyelles`, debug a non-exhaustive conditional. Assessment: 8 questions. Do **not** reuse the exact functions of the 2026 exam subjects here (those belong to the simulator later).
2. `tables-dicts` — tuples (immutability, returning several values), dictionaries (create, read, update, `keys()`, `values()`, `items()`, `KeyError`), a table as a list of dicts, filter, aggregate (average with `None` when nothing matches), count by value, sort a table by a field using a named function, find duplicates, read CSV with `csv.DictReader` on a string, merge two tables on a key. Use a neutral dataset (films, élèves), not the exam datasets. Visual: table ↔ list of dicts. Guided: `echanger`, `compter` words, `moyenne_classe`, `admis(eleves, seuil)`. Challenges: `note_moyenne(films, champ, valeur)` (None if no match), `effectifs(table, champ)`, debug a sort missing its key. Assessment: 8 questions.
3. `recherche-tri` — sequential scan (search, minimum, average, linear cost), selection and insertion sort (quadratic worst case), **loop invariant** and **variant** (termination), binary search on a sorted array (logarithmic), what "cost" means (count operations), comparing n, n log n, n². Visuals: array stepper and growth chart. Guided: `recherche`, `indice_minimum`, cost-doubling QCM, `tri_insertion` (in place, checked through `setup`), binary search reasoning. Challenges: `dichotomie` returning an index or -1 **with an efficiency test** (a list subclass counting `__getitem__` calls, at most about 12 accesses for 1000 elements), debug a faulty `tri_selection`, debug an infinite loop in binary search (demonstrates the variant and the timeout path), `deuxieme_plus_grand`. Atelier idea: instrument a function with a counter. Assessment: 8 questions.

Each lesson also carries a short "repère historique" where natural (for example algorithm origins), kept factual.

### Release B — "Session 3 onward", one station at a time, always one session ahead of the tutoring
Build order: `recursivite`, `modularite-poo`, `piles-files` + `listes-chainees`, `arbres` + `abr`, `graphes` + `parcours-graphes`, `diviser-regner`, `prog-dynamique`, `modele-relationnel` + `sql-bases` + `sql-jointures` (SQLite WASM via sql.js in a worker, results table, expected-result checking), systems and networks stations, then calculability, debugging, Boyer-Moore. Add exercise types as needed: `trace` (predict output), `order` (arrange algorithm steps), SQL exercises.

### Release C — Revision centre
Flashcards (Leitner boxes from the student's mistakes), glossary (generated from all `definitions`), quizzes, "mistakes to review" (from real data), Histoire timeline, Bac-style exercises.

### Release D — Instructor dashboard
Role switch (no auth, say so in the UI). Import the student's export; progress per étape and station; exercise attempts and results; weak topics from real errors and the diagnostic; revision flags; session notes saved with the exported file; reorder and hide stations (tutor-defined path override stored in the export); next-session suggestion.

### Release E — Practical-exam simulator
Replays the three 2026 subjects (in `docs/sources/`): 1 h timer, multi-file Pyodide virtual filesystem, provided tests, numbered **"Appel professeur"** checkpoints that the tutor signs off or comments on, PNG display for Subject 3 (Pillow). Spike first: Pillow in Pyodide; the `ics` library used by Subject 1 (try micropip, else ship a small iCalendar validator shim). Do not publish the exam files on the public site until the tutor confirms he may.

### Release F — Polish
Accessibility audit, mobile pass, bundle and worker preload performance, content review with the tutor, optional backend sync decision.

---

## 7. Quality gates (must pass before reporting a phase done)

1. `npm run build` and `npm run lint` clean; `npm test` green.
2. **`npm run verify:content`** (write this script): for every lesson and the diagnostic, load Pyodide in Node, run each code exercise's `solution` against all its tests (**all must pass**), and run its `starter` against the tests (**at least one must fail**, otherwise the exercise is trivial). Also check: unique ids, every exercise has an explanation and at least one tag, QCM `answer` in range, no empty sections, every `visual` id exists. Fail the build on any error.
3. Unit tests: reducer (section/exercise events, completion, XP only on first solve), streak, level, station status, diagnostic scoring (unknown vs wrong), import/export round trip, array-stepper frame generators.
4. Manual checks in a real browser (headless Chrome acceptable): fresh start shows zeros and recommends the diagnostic; complete a lesson; reload; Python runs; an infinite loop times out and the next run still works; keyboard-only path through a lesson; 375 px mobile layout.
5. Accessibility: every control reachable by keyboard, visible focus, labelled form controls, results announced with `aria-live`.

---

## 8. Definition of done for Release A

- Deployed or deployable with `npm run build` on Netlify.
- Diagnostic, three lessons, dashboard, path, settings with export/import all working with real data.
- All quality gates above pass.
- A short `README.md`: how to run, build, deploy to Netlify, verify content, and how to add a lesson (schema + registry entry).
- Final report to Sakr in plain language: what he can use this week, what is not built yet.

---

## 9. Open items (do not block; flag in reports)
1. Exact 2027 exam dates (decides how many sessions exist).
2. Written-exam annales or sujets zéro (needed for Release B-C written practice and Release E).
3. Weekday and time of home sessions; student's device (laptop or phone).
4. Permission to publish the exam PDFs and zips on the public site.
5. Whether live progress tracking (backend) is wanted after the MVP.

---

## 10. État d'avancement (mis à jour le 30 nov. 2026)

### Release A : terminée (commit `5c47799` + suivant), **pas encore déployée**
- A1 Fondations ✅ : Vite + React 19 + TS 7 + Tailwind v4, HashRouter, shell (skip link, landmarks), reducer pur `src/domain/progress.ts`, repository localStorage versionné `src/domain/repository.ts`, registre des 27 stations `src/content/registry.ts`.
- A2 Tableau de bord + parcours ✅ : `src/pages/DashboardPage.tsx`, `src/pages/PathPage.tsx` (épine centrale, cartes alternées, « Bientôt »).
- A3 Espace leçon + exercices + Python ✅ : `src/pages/StationPage.tsx` (10 sections, reprise à la dernière section), `src/components/ExerciseCard.tsx` (QCM / réponse courte / code ; modes practice, assessment, diagnostic), Pyodide auto-hébergé dans un worker (`src/python/`, délai 5 s puis worker recréé), visuels `src/visuals/` (trace, tableau pas à pas, table ↔ dicts, courbes de croissance).
- A4 Diagnostic ✅ : `src/content/diagnostic.ts` (21 QCM + « Je ne sais pas » + 3 codes), `src/pages/DiagnosticPage.tsx` (rapport par notion, stations recommandées, refaire).
- A5 Contenu ✅ : `src/content/lessons/python-bases.ts`, `tables-dicts.ts`, `recherche-tri.ts`.
- Qualité ✅ : `npm run lint`, `npm test` (30 tests), `npm run verify:content` (29 exercices de code : solutions exécutées, starters en échec), `npm run build`, `npm run smoke` (12/12 étapes, Chrome headless, captures dans `smoke-output/`). README écrit.

### Décisions prises (à garder)
- Questions de l'évaluation finale : pas d'XP (score seulement, retentatives libres) ; XP = sections de lecture, exercices guidés/défis réussis sans solution vue, +50 par station, +20 diagnostic.
- Ouvrir une page ne compte pas pour la série (seules les vraies actions comptent).
- Les tags du diagnostic sont des identifiants de station (+ `representation`), ce qui relie directement les notions faibles aux stations.
- Brouillons de code stockés à part (`nsi-parcours/drafts`), non exportés.
- La trace `est_bissextile` (sujet pratique 1, Q1) n'est qu'une démo visuelle, jamais un exercice — à remplacer si Sakr préfère.
- Les éléments `sr-only` dans un conteneur `overflow-x-auto` exigent un parent `relative` (sinon débordement mobile).

### Changements du 30 nov. 2026 (retour de Sakr)
- **Diagnostic → Échauffement** (`/echauffement`, ancien lien `/diagnostic` redirigé ; l’identifiant interne reste `diagnostic`, aucune migration). Le diagnostic était jugé trop compliqué et décourageant. Désormais : 15 mini-défis tirés de la vie courante (recette = algorithme, machine à jus = fonction, feu tricolore = condition, poupées russes = récursivité, assiettes / boulangerie = pile / file, cadenas = clé publique…), **un défi à la fois**, « Je ne sais pas encore », explication de l’idée après chaque réponse, aucun code à écrire. Fin = « carte de départ » (Déjà à l’aise / À découvrir ensemble, bouton « Commencer »), sans score ni tableau d’erreurs. Les tags restent des identifiants de station (recommandations inchangées).
- **Nouveaux types d’exercices** utilisables partout : `order` (remettre en ordre), `match` (relier, avec traits SVG), `sort` (glisser-déposer dans des boîtes). Logique pure `src/domain/interactive.ts` (testée), composants `src/components/Interactive.tsx` : glisser à la souris ou au doigt (pointer events), clic-clic, et boutons pour le clavier.
- **`python-bases` coupée en deux** : partie 1 (séance 1, ~45 min) fonctions / conditions / boucles / listes, avec un exercice « relier » et un « remettre en ordre » ; partie 2 `python-tests` (en autonomie, ~45 min) spécification, `assert`, tests, bugs typiques. Mêmes exercices qu’avant, répartis ; ajouts : `vocabulaire`, `compte-a-rebours`, `eval-for-while`, `bugs-remedes`.

### Changements du 1er déc. 2026 : stations « Systèmes » ouvertes en avance
- La mère de l’élève a transmis les supports du lycée (chapitre 5 SoC + activité « mon smartphone », chapitre 6 processus + fiche d’exercices) : le lycée est en avance sur notre plan. Décision : **pas de nouvelle section ni de séance dans le parcours Python** ; on construit les stations existantes `architecture` et `os-processus` (étape 6) et on les ouvre tout de suite.
- Nouveau champ `school?: string` dans `StationMeta` → badge vert « Cours du lycée · Chapitre N » sur le parcours et la page station. À réutiliser pour chaque chapitre envoyé par le lycée.
- Visuels : `soc-smartphone` (blocs cliquables + scénarios qui allument/éteignent les blocs), `etats-processus` (histoire d’un processus pas à pas), `ordonnancement` (simulateur FIFO / SJF / SJF préemptif / tourniquet / priorités, processus saisissables pour vérifier la fiche, temps révélés à la demande ; moteur pur `src/visuals/scheduling.ts`, testé sur les chiffres du cours et le bac 2022), `interblocage` (graphe d’allocation, 2 scénarios).
- Ton « mémo » demandé par Sakr : analogies (studio étudiant, console et manette, hôtel pour les temps), moyens mnémotechniques (« les 3 C », « Et Rien Ne Circule » pour Coffman). Les exercices de code utilisent des données différentes de la fiche du lycée.

### Cours plus visuels (1er déc. 2026, retour de Sakr : « trop de texte »)
- **Nouveaux blocs de contenu**, utilisables dans toutes les leçons (`src/domain/types.ts`, rendu `src/components/RichBlocks.tsx`) : `cards` (cartes à icône ou à lettre, badge optionnel), `versus` (deux panneaux face à face), `flow` (étapes reliées par des flèches), `mapping` (correspondance A → B), `timeline` (frise datée), `tree` (arbre dessiné), `key` (idée clé avec ampoule). Icônes par nom, liste fermée dans `src/content/icons.ts` (vérifiée par `verify:content`).
- **Panneaux numérotés** : un titre « N. … » dans un cours ouvre automatiquement un panneau coloré avec pastille numérotée (s’applique aussi aux anciennes leçons).
- Schémas : `pc-vs-soc` (grande maison / studio) et `temps-hotel` (séjour, attente, latence sur une frise).
- `architecture` et `os-processus` : introduction et cours réécrits avec ces blocs ; les visuels « états » et « interblocage » sont maintenant dans le cours, la section Exemples visuels du chapitre 6 garde le simulateur + un récapitulatif.
- Règle de rédaction à garder : une idée = un bloc visuel + une phrase ; un 💡 `key` par partie ; les tableaux seulement pour des données chiffrées.

### Retour de Sakr sur les séances Systèmes (19 déc. 2026)
- Les séances `architecture` et `os-processus` se sont **très bien passées** : contenu structuré, fidèle au cours du lycée, utile pour expliquer à l’élève. **Garder ce format pour toutes les nouvelles stations** (voir §11).
- Le lycée ne suit pas l’ordre du programme officiel (Sakr a commencé en milieu d’année) : on construit les stations **dans l’ordre où le lycée les traite**, sans modifier le registre ni les numéros de séance.

### Changements du 19 déc. 2026 : stations « Structures » `piles-files` et `listes-chainees` ouvertes
- Demande de Sakr : deux séances prêtes sur ces chapitres. **Pas de support du lycée cette fois** (pas de badge `school`). Le contenu suit le programme officiel (annexe, rubrique « Listes, piles, files : structures linéaires ») et les deux ressources Eduscol de juillet 2021, enregistrées dans `docs/sources/` : `eduscol-types-abstraits-presentation.pdf` et `eduscol-types-abstraits-mise-en-oeuvre.pdf` (classe `Cellule(valeur, suivant)`, pile en liste Python, file en liste puis avec deux piles, coûts, `deque`). Deux erreurs de la ressource ne sont pas reprises : `from queue import deque` (on écrit `collections`) et l’idée qu’un parcours en largeur donne les valeurs d’un ABR dans l’ordre croissant.
- Noms des méthodes : ceux des sujets de bac (`est_vide`, `empiler`, `depiler`, `sommet`, `enfiler`, `defiler`). Un encadré rappelle que les noms changent selon les sujets (`pileEmpiler`…) : il faut lire l’interface donnée.
- `src/content/lessons/piles-files.ts` (séance 1, ~75 min) : interface / implémentation (analogie de la télécommande), pile LIFO, file FIFO, pile en liste Python, file en liste (`pop(0)` linéaire) ou avec deux piles, choisir sa structure. 7 guidés, 5 défis (parenthèses, taille sans détruire la pile, file à deux piles, debug `pop()`/`pop(0)`, NPI avec un test de soustraction), 8 questions d’évaluation. Atelier : Ctrl+Z avec deux piles.
- `src/content/lessons/listes-chainees.ts` (séance 2, ~60 min) : `list` Python = tableau dynamique, la cellule, le motif de parcours `while courant is not None`, ajouts / retraits et coûts, vision récursive tête / queue, tableau ou liste chaînée, pile en cellules (même interface, autre implémentation). 7 guidés, 6 défis (`depuis_tableau`, `longueur_rec`, debug `ajouter_fin` qui va un cran trop loin, `ieme` avec `IndexError`, `inverser`, `Pile` chaînée), 8 questions d’évaluation.
- **Nouveaux visuels** (`src/visuals/LinearViz.tsx`, logique pure `src/visuals/linear.ts` testée dans `linear.test.ts`) : `pile-vs-file` (mêmes ajouts dans une pile et une file, sorties comparées), `file-deux-piles` (transvasement pas à pas), `liste-chainee` (atelier : longueur, ajout en tête / en fin, retrait de la tête, pointeur `courant`, « Garder ce résultat »).
- Nouvelles icônes dans la liste fermée : `ArrowLeftRight`, `BookOpen`, `Box`, `Braces`, `Calculator`, `Eye`, `Globe`, `Package`, `Printer`, `ShoppingCart`, `Ticket`, `Undo2`, `Utensils`.
- Smoke test : 8 stations disponibles (au lieu de 6).
- Qualité : `lint` ✅, `test` 53 ✅, `verify:content` 46 exercices de code ✅, `build` ✅, `smoke` 12/12 ✅, captures desktop + 375 px vérifiées (aucun débordement horizontal, console sans erreur).

### Reste à faire / prochaine session
1. **Déployer sur Netlify** (`npm run build` puis glisser `dist/` sur app.netlify.com/drop, ou connecter le dépôt). Le dépôt git est local seulement ; ne pas le pousser en public tant que la publication des sujets 2026 (`docs/sources/`) n'est pas autorisée.
2. Relecture par Sakr de `piles-files` et `listes-chainees` ; si le lycée envoie ses supports pour ces chapitres, aligner le vocabulaire et les exemples puis ajouter le badge `school`.
3. Suite logique du lycée probable : `arbres` + `abr` (réutilisent `Cellule` → nœud à deux liens), puis `graphes`. Les stations Python de Release B (`recursivite`, `modularite-poo`) restent à construire ; `listes-chainees` y renvoie déjà (récursivité, classes).
4. Optionnel (Release F) : bundle JS ~1,07 Mo, envisager le chargement différé de StationPage/CodeMirror.
5. Le lien de la conversation ChatGPT n'a pas pu être lu (page rendue en JS) : coller le texte si des décisions y figurent.

---

## 11. Démarrer une nouvelle session Claude (référence)

À lire en premier par toute nouvelle session. Prompt type que Sakr peut coller :

> Lis `PLAN.md` (surtout §10 et §11) dans `C:\Users\belgu\OneDrive\Bureau\doc\tutorial\NSI`. Prépare la station [ID] (« [TITRE] ») pour ma prochaine séance, au même format que `os-processus` et `piles-files`. Supports du lycée : [CHEMIN DES PDF, ou « aucun »].

### Où sont les choses
- Registre des stations (titre, étape, séance, `school`) : `src/content/registry.ts`. Liste des leçons publiées : `src/content/index.ts`. Une station sans leçon s’affiche « Bientôt ».
- Leçons (données typées, pas de JSX) : `src/content/lessons/<id>.ts`. Schéma : `src/domain/types.ts`. Aide `py\`…\`` pour le code Python : `src/content/helpers.ts`.
- Visuels : composant dans `src/visuals/`, identifiant dans `src/visuals/ids.ts`, rendu dans `src/visuals/Visual.tsx`, logique pure + test Vitest à côté. Icônes : liste fermée `src/content/icons.ts` + `src/components/icons.tsx`.
- Supports du lycée envoyés par la famille : `C:\Users\belgu\OneDrive\Bureau\doc\tutorial\support de cours\`. Programme officiel et ressources Eduscol : `docs/sources/` (non versionné).

### Le format qui marche (validé par Sakr)
1. **Suivre le cours du lycée** quand il existe (ordre, vocabulaire, exemples), sinon le programme officiel + Eduscol ; les données des exercices sont **différentes** de celles de la fiche du lycée.
2. Introduction = **une analogie de la vie courante** en 4 cartes (`cards`) + un 💡 `key` + un encadré « Au bac ».
3. Cours en **parties numérotées** (`{t:'h', text:'1. …'}`) : une idée = un bloc visuel (`cards`, `versus`, `flow`, `mapping`, `tree`) + une phrase ; **un `key` par partie** ; un encadré « Le piège n°1 » ; tableaux seulement pour des données chiffrées. Le visuel interactif principal est **dans le cours** ; « Exemples visuels » = un simulateur / stepper + récapitulatif en 4 cartes.
4. Moyens mnémotechniques et liens vers les autres stations (ex. file des processus prêts ↔ `os-processus`).
5. Exercices : guidés variés (`sort`, `match`, `order`, `qcm`, `short`, 2 `code`), défis de style bac (dont au moins un `debug`), **8 questions** d’évaluation ; chaque exercice a des indices et une explication.
6. Un atelier Python ludique avec 4 idées, et un « repère historique » factuel.

### Contrôles obligatoires avant de livrer
`npm run lint`, `npm test`, `npm run verify:content` (solutions exécutées, starters en échec), `npm run build`, `npm run smoke` (mettre à jour le nombre de stations disponibles dans `scripts/smoke.ts`), puis vérifier les nouveaux visuels en vrai (Chrome headless : desktop et 375 px). Ajouter une entrée datée au §10 et committer.
