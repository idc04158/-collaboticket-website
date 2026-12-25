const CHECKLIST_HEADINGS = [
  "바로 실행할 체크리스트",
  "실무 체크리스트",
  "실행 전 체크리스트",
  "실행 체크리스트",
  "체크리스트",
] as const

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

const HEADING_ALT = CHECKLIST_HEADINGS.map(escapeRegExp).join("|")

const CHECKLIST_SECTION_RE = new RegExp(
  `(?:^|\\n)##\\s+(?:${HEADING_ALT})\\s*\\n+[\\s\\S]*?(?=\\n##\\s+|$)`,
  "g",
)

export function isInsightChecklistHeading(text: string) {
  return new RegExp(`^(?:${HEADING_ALT})$`).test(text.trim())
}

/** Remove the static checklist section so the interactive widget is the only render. */
export function stripInsightChecklistSection(body: string) {
  return body.replace(CHECKLIST_SECTION_RE, "\n").replace(/\n{3,}/g, "\n\n").trim()
}
