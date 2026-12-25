import { ArticleBlock, ArticleCell, ArticleLabel, ArticleTitle, articleSpaceClass, articleTypeClass } from "./_shell"
import { cn } from "@/lib/utils"

type Branch = string | string[]

type Props = {
  question: string
  yes: Branch
  no: Branch
  title?: string
}

function asBranch(value: Branch) {
  return Array.isArray(value) ? value.filter(Boolean).join(" ") : value
}

export function DecisionTree({ title = "?? ?????", question, yes, no }: Props) {
  const yesText = asBranch(yes)
  const noText = asBranch(no)
  return (
    <ArticleBlock tone="info">
      <ArticleTitle>{title}</ArticleTitle>
      <p className={cn(articleTypeClass.caption, articleSpaceClass.mt2, "font-semibold text-foreground")}>
        {question}
      </p>
      <div className={cn("grid sm:grid-cols-2", articleSpaceClass.mt2, articleSpaceClass.gap2)}>
        <ArticleCell>
          <ArticleLabel className="text-brand">Yes</ArticleLabel>
          <p className={cn(articleTypeClass.caption, articleSpaceClass.mt1, "text-foreground/90")}>{yesText}</p>
        </ArticleCell>
        <ArticleCell>
          <ArticleLabel>No</ArticleLabel>
          <p className={cn(articleTypeClass.caption, articleSpaceClass.mt1, "text-foreground/90")}>{noText}</p>
        </ArticleCell>
      </div>
    </ArticleBlock>
  )
}
