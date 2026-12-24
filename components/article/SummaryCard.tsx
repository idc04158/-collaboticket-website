import { ArticleBlock, ArticleBody, ArticleTitle, articleSpaceClass } from "./_shell"
import { cn } from "@/lib/utils"

type Point = string | { label?: string; body?: string; text?: string }

type Props = {
  title?: string
  points?: Point[]
  items?: Point[]
  children?: React.ReactNode
  body?: string
}

function asPoint(point: Point) {
  if (typeof point === "string") return point
  return [point.label, point.body || point.text].filter(Boolean).join(": ")
}

export function SummaryCard({ title = "? ?? ??", points = [], items = [], body, children }: Props) {
  const lines = (points.length > 0 ? points : items).map(asPoint).filter(Boolean)

  return (
    <ArticleBlock tone="brand">
      <ArticleTitle>{title}</ArticleTitle>
      {lines.length > 0 ? (
        <ul className={cn("article-list", articleSpaceClass.mt2)}>
          {lines.map((point) => (
            <li key={point} className="article-list-item">
              <span className="article-list-item__marker" aria-hidden="true">
                <span className="size-1.5 rounded-full bg-brand" />
              </span>
              <div className="article-list-item__body">
                <p className="article-list-item__title font-normal text-foreground/90">{point}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ArticleBody>{children ?? body}</ArticleBody>
      )}
    </ArticleBlock>
  )
}
