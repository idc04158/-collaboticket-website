import type { Metadata } from "next"

import { MarketingShell } from "@/components/marketing-shell"
import { MaterialsRequestForm } from "@/components/materials-request-form"
import { PageHero } from "@/components/page-hero"
import { corePlanCriteria, entranceOffers } from "@/lib/pricing-lead"

export const metadata: Metadata = {
  title: "단가표·소개서 요청 | CollaboTicket",
  description: "일본 구매 리뷰 체험단과 시장성 진단 시작가를 확인하고, 범위별 단가표와 소개서를 요청하세요.",
  alternates: { canonical: "/materials" },
}

export default function MaterialsPage() {
  return (
    <MarketingShell>
      <PageHero
        label="Materials"
        title="단가표·소개서 요청"
        description="입구 상품 시작가를 확인한 뒤, 코어·애드온 범위별 단가표와 소개서를 받아 보세요."
      />
      <section className="py-16 lg:py-20">
        <div className="mx-auto grid max-w-5xl gap-8 px-6 lg:grid-cols-2">
          <div className="space-y-4">
            {entranceOffers.map((offer) => (
              <article key={offer.name} className="rounded-2xl border border-border bg-card p-5">
                <h2 className="text-base font-bold">{offer.name}</h2>
                <p className="mt-2 text-2xl font-black">{offer.price}</p>
                <p className="mt-1 text-sm text-muted-foreground">{offer.note}</p>
              </article>
            ))}
            <article className="rounded-2xl border border-border bg-[var(--surface-elevated)] p-5">
              <h2 className="text-base font-bold">코어·애드온 기준</h2>
              <ul className="mt-3 space-y-2 text-sm text-foreground/80">
                {corePlanCriteria.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-muted-foreground">금액은 자료 요청 후 안내합니다.</p>
            </article>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <MaterialsRequestForm />
          </div>
        </div>
      </section>
    </MarketingShell>
  )
}
