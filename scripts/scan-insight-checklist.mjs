import fs from "fs"
import path from "path"

const BLOG_DIR = path.join(process.cwd(), "content", "blog")
const HEADING_ALT =
  "바로 실행할 체크리스트|실무 체크리스트|실행 전 체크리스트|실행 체크리스트|체크리스트"
const SECTION_RE = new RegExp(
  `(?:^|\\n)##\\s+(?:${HEADING_ALT})\\s*\\n+([\\s\\S]*?)(?=\\n##\\s+|$)`,
)
const STRIP_RE = new RegExp(
  `(?:^|\\n)##\\s+(?:${HEADING_ALT})\\s*\\n+[\\s\\S]*?(?=\\n##\\s+|$)`,
  "g",
)

function cleanChecklistMarkdown(line) {
  return line
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim()
}

function extractChecklist(content) {
  const sectionMatch = content.match(SECTION_RE)
  if (!sectionMatch) return []
  return sectionMatch[1]
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+(\[[ x]\]\s*)?/.test(line))
    .map((line) => line.replace(/^[-*]\s+\[[ x]\]\s*/, "").replace(/^[-*]\s+/, "").trim())
    .map(cleanChecklistMarkdown)
    .filter((line) => line.length > 0 && !line.startsWith("#") && !line.startsWith("<"))
    .slice(0, 8)
}

const files = fs.readdirSync(BLOG_DIR).filter((name) => name.endsWith(".md"))
const issues = []

for (const file of files) {
  const content = fs.readFileSync(path.join(BLOG_DIR, file), "utf8")
  const stripped = content.replace(STRIP_RE, "\n")
  if (new RegExp(`^##\\s+(?:${HEADING_ALT})\\s*$`, "m").test(stripped)) {
    issues.push({ file, type: "section-remain" })
  }
  const items = extractChecklist(content)
  for (const item of items) {
    if (/\[|\]\(|`|\*\*/.test(item)) {
      issues.push({ file, type: "raw-markdown", item })
    }
  }
}

console.log(
  JSON.stringify(
    {
      files: files.length,
      issues: issues.length,
      samples: issues.slice(0, 20),
    },
    null,
    2,
  ),
)

if (issues.length > 0) process.exit(1)
