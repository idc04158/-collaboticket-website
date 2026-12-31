import { MaterialsRequestForm } from "@/components/materials-request-form"
import { corePlanCriteria, entranceOffers } from "@/lib/pricing-lead"

export function PricingLeadSection() {
  return (
    <section id="materials" className="scroll-mt-24 py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:px-8">
        <div>
          <p className="section-label">가격 안내</p>
          <h2 className="type-section-title mt-4">입구 상품만 시작가를 공개합니다</h2>
          <p className="type-lead mt-4 text-muted-foreground">
            코어·애드온 금액은 조건별 단가표로 안내합니다. 입구 상품만 시작가 한 줄을 공개합니다.
          </p>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {entranceOffers.map((offer) => (
              <li key={offer.name} className="rounded-2xl border border-border bg-card p-5">
                <p className="text-sm font-semibold text-muted-foreground">{offer.name}</p>
                <p className="mt-2 text-2xl font-black tracking-tight">{offer.price}</p>
                <p className="mt-1 text-sm text-muted-foreground">{offer.note}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-2xl border border-border bg-[var(--surface-elevated)] p-5">
            <h3 className="text-base font-bold">코어·애드온 기준</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-foreground/80">
              {corePlanCriteria.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted-foreground">코어·애드온 금액은 자료 요청 후 범위별 단가표로 안내합니다.</p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h3 className="text-lg font-bold">단가표·소개서 받기</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            이름, 회사, 이메일, 관심 영역만 남겨 주세요. 상세 상담은 상담 신청 폼에서 이어갈 수 있습니다.
          </p>
          <div className="mt-5">
            <MaterialsRequestForm />
          </div>
        </div>
      </div>
    </section>
  )
}
