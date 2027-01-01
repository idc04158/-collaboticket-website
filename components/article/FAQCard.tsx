"use client"

import type { ReactNode } from "react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { articleAccordionClass, articleTypeClass } from "@/lib/design-tokens"
import { cn } from "@/lib/utils"

type Item = {
  question: string
  answer: string
}

type Props = {
  title?: string
  items: Item[]
}

function stripFaqMarkup(answer: string) {
  return String(answer || "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
}

function answerPreview(answer: string) {
  const cleaned = stripFaqMarkup(answer)
  if (!cleaned) return ""

  const sentence = cleaned.match(/^(.{20,}?[.??])(?:\s+|$)/)
  const preview = sentence?.[1] || cleaned
  if (preview.length <= 72) return preview
  return `${preview.slice(0, 70).trimEnd()}…`
}

function safeFaqHref(href: string) {
  const value = href.trim()
  if (/^https?:\/\//i.test(value)) return value
  if (value.startsWith("/") && !value.startsWith("//")) return value
  if (value.startsWith("./") || value.startsWith("../") || value.startsWith("#")) return value
  return null
}

function renderFaqAnswer(answer: string) {
  const tokens: ReactNode[] = []
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = pattern.exec(answer))) {
    if (match.index > lastIndex) {
      tokens.push(answer.slice(lastIndex, match.index))
    }
    if (match[1] && match[2]) {
      const href = safeFaqHref(match[2])
      tokens.push(
        href ? (
          <a
            key={`faq-link-${key++}`}
            href={href}
            className="font-medium text-brand underline-offset-4 hover:underline"
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          >
            {match[1]}
          </a>
        ) : (
          match[1]
        ),
      )
    } else if (match[3]) {
      tokens.push(
        <code key={`faq-code-${key++}`} className="rounded bg-muted px-1 py-0.5 text-[0.85em]">
          {match[3]}
        </code>,
      )
    } else if (match[4]) {
      tokens.push(<strong key={`faq-strong-${key++}`}>{match[4]}</strong>)
    }
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < answer.length) tokens.push(answer.slice(lastIndex))
  return tokens
}

export function FAQCard({ title, items = [] }: Props) {
  if (!items.length) return null

  return (
    <div className="w-full">
      {title ? <p className={cn(articleTypeClass.title, "mb-[var(--article-space-2)] text-foreground")}>{title}</p> : null}
      <Accordion type="multiple" className={articleAccordionClass.root}>
        {items.map((item, index) => {
          const preview = answerPreview(item.answer)
          return (
            <AccordionItem
              key={`${index}-${item.question}`}
              value={`faq-${index}`}
              className={cn("group border-0", articleAccordionClass.item)}
            >
              <AccordionTrigger
                className={cn(
                  articleAccordionClass.trigger,
                  "hover:no-underline [&[data-state=open]>svg]:rotate-180",
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col justify-center py-3.5 pr-1 text-left">
                  <span className={cn(articleTypeClass.faqQuestion, "text-foreground")}>{item.question}</span>
                  {preview ? (
                    <span className={articleAccordionClass.preview}>{preview}</span>
                  ) : null}
                </span>
              </AccordionTrigger>
              <AccordionContent className={articleAccordionClass.content}>
                <p className={cn(articleTypeClass.caption, "pb-4 text-muted-foreground")}>{renderFaqAnswer(item.answer)}</p>
              </AccordionContent>
            </AccordionItem>
          )
        })}
      </Accordion>
    </div>
  )
}
