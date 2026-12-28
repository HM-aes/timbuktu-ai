#!/usr/bin/env node
/**
 * One-time patch: soften DB connection errors in lib/hud.ts and lib/queries.ts.
 * Run from repo root: node scripts/patch-db-graceful.mjs
 */
import fs from "node:fs"
import path from "node:path"

const root = process.cwd()

function read(rel) {
  const p = path.join(root, rel)
  if (!fs.existsSync(p)) return null
  return fs.readFileSync(p, "utf8")
}

function write(rel, text) {
  fs.writeFileSync(path.join(root, rel), text, "utf8")
  console.log("updated", rel)
}

const errorsImport = `import { isDbConnectionError } from "@/lib/db/errors"\n`

function patchHud(src) {
  if (src.includes("isDbConnectionError")) return src

  let out = src
  if (!out.includes(errorsImport.trim())) {
    const anchor = out.includes('import "server-only"')
      ? 'import "server-only"\n\n'
      : ""
    if (anchor && out.startsWith(anchor)) {
      out = anchor + errorsImport + out.slice(anchor.length)
    } else {
      out = errorsImport + out
    }
  }

  const needle = "  const rows = await db"
  if (!out.includes(needle)) {
    console.warn("lib/hud.ts: could not find row query block; patch manually")
    return out
  }

  const replacement = `  let rows
  try {
    rows = await db`
  out = out.replace(needle, replacement)

  const groupBy = ".groupBy(bucket)"
  const idx = out.indexOf(groupBy)
  if (idx === -1) {
    console.warn("lib/hud.ts: missing .groupBy(bucket)")
    return out
  }
  const after = idx + groupBy.length
  const inject = `

  } catch (error) {
    if (isDbConnectionError(error)) {
      console.warn("[hud] database unavailable; using empty buckets")
      rows = []
    } else {
      throw error
    }
  }`

  if (!out.includes("[hud] database unavailable")) {
    out = out.slice(0, after) + inject + out.slice(after)
  }

  return out
}

function patchQueries(src) {
  if (src.includes("withDb")) return src

  const importLine = `import { withDb } from "@/lib/db/with-db"\n`
  if (!src.includes(importLine.trim())) {
    const afterServer = src.indexOf('"server-only"\n')
    if (afterServer !== -1) {
      const insertAt = afterServer + '"server-only"\n'.length + 1
      src = src.slice(0, insertAt) + importLine + src.slice(insertAt)
    } else {
      src = importLine + src
    }
  }

  console.warn(
    "lib/queries.ts: added withDb import only — wrap hot paths manually or re-run after granting agent file access.",
  )
  return src
}

const hud = read("lib/hud.ts")
if (hud) write("lib/hud.ts", patchHud(hud))
else console.warn("skip lib/hud.ts (not found)")

const queries = read("lib/queries.ts")
if (queries) write("lib/queries.ts", patchQueries(queries))
else console.warn("skip lib/queries.ts (not found)")