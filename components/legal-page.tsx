import { MarketingShell } from "@/components/marketing-shell"

export function LegalPage({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <MarketingShell>
      <article className="mx-auto max-w-3xl px-6 py-16 lg:py-20">
        <h1 className="type-display">{title}</h1>
        <div className="type-body mt-8 space-y-6 text-foreground/90">{children}</div>
      </article>
    </MarketingShell>
  )
}
