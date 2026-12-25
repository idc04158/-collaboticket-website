#!/usr/bin/env node
/**
 * Scan AI 30s summaries for hero-description reuse, mid-sentence cuts, and citation-only bullets.
 *
 * Usage:
 *   node scripts/scan-insight-summary.mjs
 */

import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { fileURLToPath } from "url"

import { extractSummaryParagraph } from "../lib/insight-summary.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BLOG_DIR = path.join(__dirname, "..", "content", "blog")
const SENTENCE_END = /[.!?…]["'”’)\]」』]*$/
const CITATION_ONLY = /^\s*[(\[]/
const CUT_MARKERS = ["할인보다", "검색어마다", "예상됩니다", "주요", "수요"]

function core(text) {
  return text.replace(/\s+/g, " ").trim()
}

function descriptionFragments(description) {
  const cleaned = core(description)
  if (!cleaned) return []
  const parts = cleaned.split(/(?<=[.!?…。])\s+/).map(core).filter((part) => part.length >= 12)
  return [cleaned, ...parts]
}

let files = 0
let issues = 0
const samples = [
  "amazon-japan-search-ranking-2026-jul",
  "amazon-japan-prime-sale-fall-2025",
  "yahoo-chou-paypay-festival-2026-july",
]

for (const file of fs.readdirSync(BLOG_DIR).filter((name) => name.endsWith(".md"))) {
  files += 1
  const slug = file.replace(/\.md$/, "")
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8")
  const { data, content } = matter(raw)
  const description = String(data.description || "")
  const summary = extractSummaryParagraph(content, description)
  const lines = summary.split(/\n+/).map((line) => line.trim()).filter(Boolean)
  const fileIssues = []

  if (lines.length === 0) fileIssues.push("empty summary")

  const descCores = descriptionFragments(description)
  for (const line of lines) {
    const lineCore = core(line)
    if (descCores.some((desc) => desc === lineCore)) {
      fileIssues.push(`description reuse: ${lineCore}`)
    }
    const descriptionCore = core(description)
    if (descriptionCore.length >= 12 && lineCore.includes(descriptionCore)) {
      fileIssues.push(`description fragment: ${lineCore}`)
    }
    if (!SENTENCE_END.test(lineCore)) fileIssues.push(`no sentence end: ${lineCore}`)
    if (CITATION_ONLY.test(lineCore)) fileIssues.push(`citation-only: ${lineCore}`)
    for (const marker of CUT_MARKERS) {
      if (lineCore.endsWith(marker)) fileIssues.push(`cut at ${marker}: ${lineCore}`)
    }
  }

  if (samples.includes(slug)) {
    console.log(`\n[sample] ${slug}`)
    console.log(`  description: ${core(description)}`)
    for (const line of lines) console.log(`  - ${line}`)
  }

  if (!fileIssues.length) continue
  issues += fileIssues.length
  console.log(`\n${file}`)
  for (const issue of fileIssues) console.log(`  ${issue}`)
}

console.log(`\nscanned ${files} files, ${issues} issues`)
if (issues > 0) process.exitCode = 1
