# Parcours NSI

Plateforme d’apprentissage NSI Terminale (React + TypeScript, Python dans le navigateur avec Pyodide). C’est une application statique : pas de serveur et pas de compte. La progression est enregistrée dans le navigateur de l’élève.

Le cahier des charges complet est dans [`PLAN.md`](PLAN.md). Les documents sources (programmes officiels, sujets d’épreuve pratique 2026, maquette) sont dans `docs/sources/`.

## Lancer en local

Il faut Node 22 ou plus récent.

```bash
npm install
npm run dev        # http://localhost:5173 (copie d'abord Pyodide dans public/pyodide)
```

## Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérifie les types puis construit le site statique dans `dist/` |
| `npm run preview` | Sert `dist/` en local |
| `npm test` | Tests unitaires (Vitest) : reducer, XP, série, statuts, échauffement (diagnostic), exercices interactifs, import/export, générateurs du pas-à-pas |
| `npm run lint` | oxlint |
| `npm run verify:content` | Vérifie le contenu : exécute **chaque solution** contre ses tests (toutes doivent passer) et chaque code de départ (au moins un test doit échouer), et contrôle la structure (identifiants uniques, explications, tags, réponses de QCM, visuels existants…) |
| `npm run smoke` | Test de bout en bout dans Chrome headless, sur le build (à lancer après `npm run build`). Captures d’écran dans `smoke-output/`. Si Chrome n’est pas trouvé, définir `CHROME_PATH`. |

Avant de livrer, ces commandes doivent toutes réussir : `npm run lint && npm test && npm run verify:content && npm run build && npm run smoke`.

## Déployer sur Netlify

Le fichier `netlify.toml` est déjà prêt (`npm run build`, dossier publié : `dist`).

- **Depuis Git** : sur Netlify, « Add new site » → « Import an existing project », choisir le dépôt. Les réglages sont lus dans `netlify.toml`.
- **Sans Git** : lancer `npm run build`, puis glisser-déposer le dossier `dist/` sur https://app.netlify.com/drop.

Le routage utilise des URL avec `#` (HashRouter) et `base: './'`. Aucune règle de redirection n’est donc nécessaire. Pyodide (environ 10 Mo) est servi depuis le site lui-même (`dist/pyodide/`).

## Progression et tuteur

- Les données restent dans le `localStorage` du navigateur (clé `nsi-parcours/progress`). Le JSON est versionné (`version: 1`) et la lecture est tolérante.
- **Réglages → Exporter** télécharge ou copie un fichier JSON. C’est ce fichier que l’élève envoie au tuteur. **Importer** remplace la progression du navigateur.
- Toutes les modifications de progression passent par un seul reducer pur (`src/domain/progress.ts`). XP, niveaux, série et statuts sont calculés à partir des événements enregistrés.

## Ajouter une leçon

1. **Registre** : la station doit exister dans `src/content/registry.ts` (titre, étape, origine, séance, référence au programme, durée). Une station sans leçon s’affiche « Bientôt ».
2. **Contenu** : créer `src/content/lessons/<id>.ts` qui exporte un objet `Lesson` (schéma dans `src/domain/types.ts`) :
   - `objectives`, `intro`, `course`, `visuals` : tableaux de blocs `{t:'p'|'h'|'list'|'code'|'callout'|'table'|'visual', …}` ;
   - `definitions` (`{term, def}`), `retenir` (chaînes), `history` (repère historique, facultatif) ;
   - `guided`, `challenges`, `assessment` : exercices `qcm` (`options`, `answer`), `short` (`accept`) ou `code` (`starter`, `solution`, `tests`, `debug?`). Chaque exercice a un `id` (a-z, 0-9, -), un `title`, un `prompt`, des `tags`, des `hints?` et une `explanation` ;
   - test de code : `{label, setup?, expr, expected?}` (comparaison `==`, booléen strict) ou `{label, expr, raises: 'AssertionError'}`. `setup` et `expr` sont du Python. Le `setup` s’exécute dans une copie de l’espace de noms de l’élève.
   - `playground` : `{starter, ideas}`.
   - Le texte accepte `` `code` `` et `**gras**`. Le code Python s’écrit avec le gabarit `` py`…` `` (antislashs conservés).
3. **Index** : ajouter la leçon à `src/content/index.ts`.
4. **Visuels** : un nouveau visuel s’ajoute dans `src/visuals/ids.ts` et `src/visuals/Visual.tsx`.
5. Lancer `npm run verify:content`.

## Structure

```
src/domain/     types, reducer et sélecteurs, persistance, diagnostic, recommandations (logique pure, testée)
src/content/    registre des stations, leçons, échauffement (diagnostic.ts)
src/python/     worker Pyodide, exécuteur avec délai (5 s, le worker est recréé), correcteur Python, aides d'erreur
src/visuals/    trace pas à pas, tableau pas à pas, table ↔ dictionnaires, courbes de croissance
src/components/ éditeur CodeMirror, cartes d'exercices, rendu des blocs, mise en page
src/pages/      tableau de bord, parcours, station (10 sections), échauffement, réglages
scripts/        copie de Pyodide, vérification du contenu, test de bout en bout
```
