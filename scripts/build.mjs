import { execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')
const hubDir = path.join(rootDir, 'portal')
const portalsDir = path.join(rootDir, 'portals')

function run(command, extraEnv = {}) {
  console.log(`\n▶ ${command}`)
  execSync(command, {
    cwd: rootDir,
    stdio: 'inherit',
    env: { ...process.env, ...extraEnv },
  })
}

// 1. Clean output directory
rmSync(distDir, { recursive: true, force: true })
mkdirSync(distDir, { recursive: true })

// 2. Build main YIDTech hub portal -> dist/
console.log('=== Building YIDTech Hub Portal (/) ===')
run('npm --workspace=portal run docs:build', { DOCS_BASE: '/' })

const hubDist = path.join(hubDir, 'docs', '.vitepress', 'dist')
if (!existsSync(hubDist)) {
  throw new Error(`Hub build output not found at ${hubDist}`)
}
cpSync(hubDist, distDir, { recursive: true })

// 3. Auto-discover and build every sub-portal in portals/*
const builtPortals = [{ name: 'portal (hub)', route: '/' }]

if (existsSync(portalsDir)) {
  const entries = readdirSync(portalsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()

  for (const slug of entries) {
    const portalPath = path.join(portalsDir, slug)
    const pkgPath = path.join(portalPath, 'package.json')
    if (!existsSync(pkgPath)) {
      console.log(`Skipping portals/${slug} (no package.json)`)
      continue
    }

    const base = `/${slug}/`
    console.log(`\n=== Building Sub-Portal: ${slug} (${base}) ===`)
    run(`npm --workspace=portals/${slug} run docs:build`, { DOCS_BASE: base })

    const portalDist = path.join(portalPath, 'docs', '.vitepress', 'dist')
    if (!existsSync(portalDist)) {
      throw new Error(`Sub-portal build output not found at ${portalDist}`)
    }

    const targetDir = path.join(distDir, slug)
    mkdirSync(targetDir, { recursive: true })
    cpSync(portalDist, targetDir, { recursive: true })
    builtPortals.push({ name: slug, route: base })
  }
}

// 4. Disable Jekyll processing on GitHub Pages
writeFileSync(path.join(distDir, '.nojekyll'), '')

console.log('\n✅ Build complete! Output ready in ./dist:')
for (const item of builtPortals) {
  console.log(`   - ${item.name} -> ${item.route}`)
}
