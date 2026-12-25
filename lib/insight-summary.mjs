import { polishInsightCopy } from "./insight-plaintext-polish.mjs"

const SENTENCE_END = /[.!?…]["'”’)\]」』]*$/
const CITATION_ONLY = /^\s*[(\[]/

function stripMarkdownNoise(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^[-*•✓]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
}

function splitSummarySentences(text) {
  const chunks = []

  for (const rawLine of text.split(/\n+/)) {
    const line = rawLine.replace(/^(?:[-*•✓]+|\d+[.)])\s+/, "").trim()
    if (!line) continue

    const parts = line.split(/(?<=[.!?…。])\s+/)
    for (const part of parts) {
      const sentence = part.trim()
      if (!sentence) continue
      if (CITATION_ONLY.test(sentence) && chunks.length > 0) {
        chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${sentence}`
        continue
      }
      chunks.push(sentence)
    }
  }

  return chunks
}

function ensureSentenceEnd(line) {
  if (SENTENCE_END.test(line)) return line
  return `${line}.`
}

function takeUniqueLines(lines, max) {
  const unique = []
  for (const line of lines) {
    if (unique.some((existing) => existing === line || existing.includes(line) || line.includes(existing))) {
      continue
    }
    unique.push(line)
    if (unique.length >= max) break
  }
  return unique
}

function extractBulletLines(text, max = 3) {
  const bullets = []
  for (const rawLine of text.split(/\n+/)) {
    if (!/^\s*[-*•✓]\s+/.test(rawLine)) continue
    const line = polishInsightCopy(stripMarkdownNoise(rawLine)).replace(/^(?:[-*•✓]+|\d+[.)])\s+/, "").trim()
    if (line.length < 12) continue
    if (CITATION_ONLY.test(line)) continue
    if (/^(이 세 가지|오늘은|하지만)/.test(line)) continue
    bullets.push(ensureSentenceEnd(line))
  }
  return takeUniqueLines(bullets, max)
}

/** Short lede lines for the AI 30s summary — never dump a whole section. */
export function compactSummaryLines(text, max = 3) {
  const cleaned = polishInsightCopy(stripMarkdownNoise(text)).trim()
  if (!cleaned) return []

  const fromBullets = extractBulletLines(text, max)
  if (fromBullets.length > 0) return fromBullets

  const sentences = splitSummarySentences(cleaned)
    .filter((line) => {
      if (line.length < 12) return false
      if (CITATION_ONLY.test(line)) return false
      if (!SENTENCE_END.test(line)) return false
      if (/^(이 세 가지|오늘은|하지만)/.test(line)) return false
      return true
    })

  return takeUniqueLines(sentences, max)
}

function extractBodyIntro(content) {
  const beforeFirstH2 = content.split(/\n##\s+/)[0] || content
  return beforeFirstH2
    .replace(/^#.+$/gm, "")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/^\s*\|.*$/gm, "")
    .trim()
}

export function extractSummaryParagraph(content, description = "") {
  const sectionPatterns = [
    /(?:^|\n)##\s+결론(?:\s*\([^)]*\))?\s*\n+([\s\S]*?)(?=\n##|\n!\[|$)/,
    /(?:^|\n)##\s+AI 30초 요약\s*\n+([\s\S]*?)(?=\n##|\n!\[|$)/,
    /(?:^|\n)##\s+요약\s*\n+([\s\S]*?)(?=\n##|\n!\[|$)/,
  ]

  for (const pattern of sectionPatterns) {
    const match = content.match(pattern)
    if (!match) continue
    const fromSection = compactSummaryLines(match[1])
    if (fromSection.length > 0) return fromSection.join("\n")
    const looseSection = match[1]
      .split(/\n+/)
      .map((line) => polishInsightCopy(stripMarkdownNoise(line)).replace(/^(?:[-*•✓]+|\d+[.)])\s+/, "").trim())
      .filter((line) => line.length >= 12 && !CITATION_ONLY.test(line))
      .map(ensureSentenceEnd)
    if (looseSection.length > 0) return takeUniqueLines(looseSection, 3).join("\n")
  }

  const fromIntro = compactSummaryLines(extractBodyIntro(content))
  if (fromIntro.length > 0) return fromIntro.join("\n")

  return compactSummaryLines(description).join("\n")
}
