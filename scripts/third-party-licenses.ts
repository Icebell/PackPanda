import fs from 'node:fs'
import path from 'node:path'
import type { Plugin } from 'vite'

const root = path.resolve(__dirname, '..')

// Build tools whose own code or CSS ends up in the app
const BUILD_TOOLS = ['tailwindcss', 'vite-plugin-pwa']

const readJson = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'))

function findPackage(name: string, from: string): string {
  for (let dir = from; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'node_modules', name)
    if (fs.existsSync(path.join(candidate, 'package.json'))) return fs.realpathSync(candidate)
    if (dir === path.dirname(dir)) throw new Error(`Package ${name} not found from ${from}`)
  }
}

function licenseText(dir: string, pkg: { name: string; license?: string; author?: string | { name: string } }): string {
  const file = fs.readdirSync(dir).find(f => /^licen[sc]e/i.test(f))
  if (file) return fs.readFileSync(path.join(dir, file), 'utf8').trim()

  // A few packages declare MIT but ship no licence file
  const author = typeof pkg.author === 'string' ? pkg.author : pkg.author?.name
  if (pkg.license !== 'MIT' || !author) throw new Error(`No licence text found for ${pkg.name}`)
  const mitTerms = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8').replace(/^Copyright .*$/m, `Copyright (c) ${author}`)
  return mitTerms.trim()
}

export function buildLicenseFile(): string {
  const rootPkg = readJson(path.join(root, 'package.json'))
  const found = new Map<string, string>()

  const add = (name: string, from: string, withDependencies = true) => {
    const dir = findPackage(name, from)
    const pkg = readJson(path.join(dir, 'package.json'))
    const id = `${pkg.name} ${pkg.version}`
    if (found.has(id)) return
    found.set(id, `${id} (${pkg.license})\n\n${licenseText(dir, pkg)}`)
    if (withDependencies) Object.keys(pkg.dependencies ?? {}).forEach(dep => add(dep, dir))
  }

  Object.keys({ ...rootPkg.dependencies, ...rootPkg.peerDependencies }).forEach(name => add(name, root))
  BUILD_TOOLS.forEach(name => add(name, root, false))

  const packages = [...found].sort(([a], [b]) => a.localeCompare(b)).map(([, text]) => text)
  const attributions = fs.readFileSync(path.join(root, 'ATTRIBUTIONS.md'), 'utf8').trim()
  // The BOM makes browsers read the file as UTF-8 even if the server sends no charset
  return '\uFEFF' + [attributions, ...packages].join(`\n\n${'-'.repeat(80)}\n\n`) + '\n'
}

export function thirdPartyLicenses(): Plugin {
  return {
    name: 'third-party-licenses',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'third-party-licenses.txt', source: buildLicenseFile() })
    },
  }
}
