import { ArticleBlock, ArticleCell, ArticleTitle, articleSpaceClass, articleTypeClass } from "./_shell"
import { cn } from "@/lib/utils"

type Card = {
  title?: string
  body?: string
  points?: string[]
  action?: string
  budget?: string
}

type Props = {
  title?: string
  cards?: Card[]
  items?: Card[]
}

function asCard(card: Card) {
  const extra = [card.action, card.budget, ...(card.points || [])].filter(Boolean).join(" ")
  return {
    title: card.title || "",
    body: card.body || extra,
  }
}

export function InfoCardGrid({ title = "??? ????", cards = [], items = [] }: Props) {
  const list = (cards.length > 0 ? cards : items).map(asCard).filter((card) => card.title || card.body)

  return (
    <ArticleBlock tone="default">
      {title ? <ArticleTitle>{title}</ArticleTitle> : null}
      <ul className={cn("grid grid-cols-1", articleSpaceClass.mt2, articleSpaceClass.gap2)}>
        {list.map((card) => (
          <li key={`${card.title}-${card.body}`}>
            <ArticleCell>
              <p className={cn(articleTypeClass.title, "text-foreground")}>{card.title}</p>
              <p className={cn(articleTypeClass.caption, articleSpaceClass.mt1, "text-muted-foreground")}>
                {card.body}
              </p>
            </ArticleCell>
          </li>
        ))}
      </ul>
    </ArticleBlock>
  )
}
