// Copies the self-hosted Pyodide runtime from node_modules into public/pyodide.
import { copyFileSync, mkdirSync, existsSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'node_modules', 'pyodide')
const dest = join(root, 'public', 'pyodide')
const files = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']

mkdirSync(dest, { recursive: true })
for (const f of files) {
  const from = join(src, f)
  const to = join(dest, f)
  if (!existsSync(from)) {
    console.error(`[copy-pyodide] missing ${from}: run npm install`)
    process.exit(1)
  }
  if (existsSync(to) && statSync(to).size === statSync(from).size) continue
  copyFileSync(from, to)
}
console.log('[copy-pyodide] Pyodide runtime ready in public/pyodide')
