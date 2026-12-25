const STRIP_HEADINGS = [
  "AI 30초 요약",
  "요약",
  "바로 실행할 체크리스트",
  "실무 체크리스트",
  "실행 전 체크리스트",
  "실행 체크리스트",
  "체크리스트",
  "관련 리포트",
]

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function stripHeadingSection(body: string, heading: string) {
  const pattern = new RegExp(
    `(?:^|\\n)##\\s+${escapeRegExp(heading)}\\s*\\n[\\s\\S]*?(?=\\n##\\s+|$)`,
    "g",
  )
  return body.replace(pattern, "\n")
}

/** Remove sections that are rendered elsewhere (summary card, checklist widget, related rail). */
export function stripInsightRenderSections(body: string) {
  let next = body.replace(/\r\n/g, "\n")
  for (const heading of STRIP_HEADINGS) {
    next = stripHeadingSection(next, heading)
  }
  next = next.replace(
    /^##\s+(?:참고\s*출처|참고한\s*자료|이\s*글의\s*근거\s*자료|References)[\s\S]*?(?=^##\s+|(?![\s\S]))/gim,
    "",
  )
  return next.replace(/\n{3,}/g, "\n\n").trim()
}

export function isInsightRenderOnlyHeading(text: string) {
  return /^(?:AI 30초 요약|요약|바로 실행할 체크리스트|실무 체크리스트|실행 전 체크리스트|실행 체크리스트|체크리스트|관련 리포트)$/.test(
    text.trim(),
  )
}
