import { isPlaceholderInsightImage } from "@/lib/insight-image"

const MID_VISUAL_TAGS =
  /<(?:StepFlow|InfoCardGrid|ComparisonTable|CauseEffect|Funnel|Framework|Checklist|PriorityMatrix|ProsCons|BeforeAfter|MetricCard|Timeline|DecisionTree)\b/

const SKIP_HEADING = /자주 묻는 질문|참고|다음 단계|관련 리포트|관련 토픽|AI 30초 요약|체크리스트/

function firstSentence(text: string) {
  const cleaned = text
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/^\s*\|.*$/gm, " ")
    .replace(/^\s*(?:[-*]|\d+\.)\s+/gm, "")
    .replace(/[✓✔]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
  if (!cleaned) return ""
  const sentence = cleaned.split(/(?<=다\.|요\.|[.?!])\s+/)[0] || cleaned
  return sentence.replace(/^\d+\.\s*/, "").slice(0, 90)
}

function hasLaterBodyImage(source: string) {
  const matches = [...source.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)]
  return matches.some((match, index) => {
    const url = match[1] || ""
    if (isPlaceholderInsightImage(url)) return false
    if (index === 0 && (match.index ?? 0) < 900) return false
    return (match.index ?? 0) >= 900
  })
}

/** Insert a mid-article comparison card when a long body has no diagram or later image. */
export function ensureInsightMidVisual(source: string) {
  const body = source.replace(/\r\n/g, "\n")
  if (body.length < 1800) return body
  if (MID_VISUAL_TAGS.test(body)) return body
  if (hasLaterBodyImage(body)) return body

  const headings: { title: string; index: number }[] = []
  const headingRe = /^##\s+(.+)$/gm
  let match: RegExpExecArray | null
  while ((match = headingRe.exec(body))) {
    const title = match[1].replace(/[#*_`]/g, "").trim()
    if (!title || SKIP_HEADING.test(title)) continue
    headings.push({ title, index: match.index })
  }
  if (headings.length < 3) return body

  const cards = headings.slice(0, 3).flatMap((heading, index) => {
    const next = headings[index + 1]
    const end = next?.index ?? body.length
    const section = body.slice(heading.index, end).replace(/^##\s+.+\n/, "")
    const bodyText = firstSentence(section)
    if (!bodyText || bodyText.length < 12) return []
    return [{ title: heading.title, body: bodyText }]
  })
  if (cards.length < 2) return body

  const insertAt = headings[1]?.index ?? headings[0].index
  const block = `\n\n<InfoCardGrid title="이 글에서 먼저 볼 흐름" cards={${JSON.stringify(cards)}} />\n`
  return `${body.slice(0, insertAt).trimEnd()}${block}\n${body.slice(insertAt)}`
}
