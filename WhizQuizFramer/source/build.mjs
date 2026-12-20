// Builds ../index.html and ../app.js from the Framer component.
// Run: npm install && npm run build
import { build } from "esbuild"
import { readFileSync, writeFileSync, rmSync } from "node:fs"
import { createHash } from "node:crypto"
import { fileURLToPath, pathToFileURL } from "node:url"
import { dirname, join } from "node:path"

const here = dirname(fileURLToPath(import.meta.url))
const out = dirname(here)
const tsx = readFileSync(join(here, "WhizQuiz.tsx"), "utf8")
const css = tsx.match(/const css = `\n@import[^\n]*\n([\s\S]*?)`\n/)[1]

// The styles go in the page head and the font is served from this folder.
const plugin = {
    name: "framer-to-static",
    setup(b) {
        b.onResolve({ filter: /^framer$/ }, () => ({ path: join(here, "framer.js") }))
        b.onLoad({ filter: /WhizQuiz\.tsx$/ }, () => ({
            contents: tsx.replace(/const css = `[\s\S]*?`\n/, "").replace("<style>{css}</style>", ""),
            loader: "tsx",
        }))
    },
}
const shared = { bundle: true, jsx: "automatic", plugins: [plugin], define: { "process.env.NODE_ENV": '"production"' }, logLevel: "warning" }

await build({ ...shared, entryPoints: [join(here, "app.jsx")], outfile: join(out, "app.js"), minify: true, target: "es2020", legalComments: "none" })

const tmp = join(here, ".server.mjs")
await build({
    ...shared,
    stdin: { contents: `import { renderToString } from "react-dom/server"; import Q from "./WhizQuiz.tsx"; export const html = renderToString(<Q logo="whizible-logo.png" resume />)`, resolveDir: here, loader: "jsx" },
    outfile: tmp, platform: "node", format: "esm",
    banner: { js: `import { createRequire } from "node:module"; const require = createRequire(import.meta.url);` },
})
const { html } = await import(pathToFileURL(tmp).href)
rmSync(tmp)

const v = createHash("sha256").update(readFileSync(join(out, "app.js"))).digest("hex").slice(0, 8)
writeFileSync(join(out, "index.html"), readFileSync(join(here, "page.html"), "utf8").replace("/*CSS*/", () => css.trim()).replace("<!--APP-->", () => html).replace('src="app.js"', `src="app.js?v=${v}"`))
console.log("Built", v)
