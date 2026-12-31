import Link from "next/link"

import { MarketingShell } from "@/components/marketing-shell"

export default function NotFound() {
  return (
    <MarketingShell>
      <section className="mx-auto flex max-w-3xl flex-col items-start px-6 py-24">
        <p className="text-sm font-semibold text-brand">404</p>
        <h1 className="type-display mt-3">페이지를 찾을 수 없습니다</h1>
        <p className="type-lead mt-4 text-muted-foreground">
          주소가 바뀌었거나 삭제된 페이지일 수 있습니다. 홈이나 인사이트로 이동하거나 상담을 남겨 주세요.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn-brand px-5 py-3 text-sm">
            홈으로
          </Link>
          <Link href="/insights" className="rounded-xl border border-border px-5 py-3 text-sm font-semibold">
            인사이트 보기
          </Link>
          <Link href="/contact" className="rounded-xl border border-border px-5 py-3 text-sm font-semibold">
            상담 신청
          </Link>
        </div>
      </section>
    </MarketingShell>
  )
}
