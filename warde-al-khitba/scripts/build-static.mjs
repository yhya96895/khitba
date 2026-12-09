import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const dist = join(root, "dist")
const version =
  process.env.GITHUB_SHA?.slice(0, 7) ||
  process.env.SOURCE_VERSION ||
  Date.now().toString(36)

rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })
cpSync(join(root, "site"), dist, { recursive: true })
cpSync(join(root, "public"), dist, { recursive: true })

const indexPath = join(dist, "index.html")
let html = readFileSync(indexPath, "utf8")
html = html.replace(/href="style\.css"/, `href="style.css?v=${version}"`)
html = html.replace(/src="config\.js"/, `src="config.js?v=${version}"`)
html = html.replace(/src="main\.js"/, `src="main.js?v=${version}"`)
writeFileSync(indexPath, html)

console.log(`Static site → dist/ (v=${version})`)