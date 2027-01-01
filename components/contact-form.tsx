"use client"

import { useEffect, useState } from "react"

import {
  clearSelfDiagnosis,
  formatSelfDiagnosisSummary,
  loadSelfDiagnosis,
  type SelfDiagnosisResult,
} from "@/lib/self-diagnosis"
import {
  parseContentContextFromSearch,
  type InsightContentContext,
} from "@/lib/insight-action-context"
import { saveInquiryContext, type RecommendedInsight } from "@/lib/visitor-tracking"

type Props = {
  onSuccess?: (result: ContactSubmitResult) => void
  submitLabel?: string
}

export type ContactSubmitResult = {
  id?: string
  calendarUrl: string
  kakaoUrl: string
  recommendedArticles?: RecommendedInsight[]
  profile?: {
    services: string[]
    goal: string
    category: string
  }
}

const fieldClass =
  "w-full rounded-lg border border-input bg-background p-3 text-sm shadow-xs outline-none transition focus-visible:ring-2 focus-visible:ring-[#00B140]/30"

const serviceOptions = [
  "오픈마켓 운영대행",
  "SNS 마케팅/계정 운영",
  "리뷰 체험단/커뮤니티 리뷰",
  "인플루언서 마케팅",
  "물류/정산/법인 설립",
  "일본 진출 전체 설계",
]

function FieldLabel({ children, required = false }: { children: React.ReactNode; required?: boolean }) {
  return (
    <span className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-foreground">
      {children}
      {required && (
        <span className="rounded-full bg-[#00B140]/10 px-2 py-0.5 text-[10px] font-bold text-[#00B140]">
          필수
        </span>
      )}
    </span>
  )
}

export function ContactForm({ onSuccess, submitLabel = "상담 신청하기" }: Props) {
  const [loading, setLoading] = useState(false)
  const [selfDiagnosis, setSelfDiagnosis] = useState<SelfDiagnosisResult | null>(null)
  const [email, setEmail] = useState("")
  const [detail, setDetail] = useState("")
  const [inquirySource, setInquirySource] = useState("homepage")
  const [contentContext, setContentContext] = useState<InsightContentContext | null>(null)
  const [formError, setFormError] = useState("")

  useEffect(() => {
    setSelfDiagnosis(loadSelfDiagnosis())

    const params = new URLSearchParams(window.location.search)
    const emailFromQuery = params.get("email")?.trim() || ""
    const topicFromQuery = params.get("topic")?.trim() || ""
    const sourceFromQuery = params.get("source")?.trim() || ""
    const ctx = parseContentContextFromSearch(window.location.search)

    if (emailFromQuery) setEmail(emailFromQuery)

    if (ctx) {
      setContentContext(ctx)
      setInquirySource(ctx.source || topicFromQuery || "insight-action")
      setDetail((prev) => {
        if (prev) return prev
        const checked =
          ctx.checkedItems.length > 0
            ? `체크한 항목: ${ctx.checkedItems.slice(0, 5).join(" · ")}`
            : "체크리스트에서 우선순위 받기를 눌렀습니다."
        return [
          `인사이트 글을 읽고 상담을 요청합니다.`,
          `글: ${ctx.title || ctx.slug}`,
          `진행: ${ctx.progress}`,
          checked,
        ].join("\n")
      })
    } else if (topicFromQuery === "newsletter") {
      setInquirySource("newsletter")
      setDetail((prev) => prev || "인사이트 뉴스레터 구독을 신청합니다. 매주 일본 시장 데이터 메일 수신을 원합니다.")
    } else if (topicFromQuery === "webinar") {
      setInquirySource(sourceFromQuery || "webinar")
      setDetail((prev) =>
        prev ||
        (sourceFromQuery === "webinar-materials"
          ? "지난 웨비나 녹화본과 요약 PDF를 요청합니다."
          : "웨비나 사전 신청을 요청합니다."),
      )
    } else if (topicFromQuery === "insight-mid" || topicFromQuery === "diagnosis" || topicFromQuery === "insight-action") {
      setInquirySource(sourceFromQuery || topicFromQuery)
    } else if (topicFromQuery || sourceFromQuery) {
      setInquirySource(sourceFromQuery || topicFromQuery)
    }
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    if (formData.get("website")) return

    if (!formData.get("consent")) {
      setFormError("개인정보 수집 및 이용에 동의해주세요.")
      return
    }

    const services = formData.getAll("services").join(", ")
    if (!services) {
      setFormError("필요한 서비스를 1개 이상 선택해주세요.")
      return
    }

    const phone = String(formData.get("phone") || "").replace(/\s+/g, "")
    if (!/^(?:\+82-?|0)\d{1,2}-?\d{3,4}-?\d{4}$/.test(phone)) {
      setFormError("연락 가능한 전화번호를 확인해 주세요. 예: 010-1234-5678")
      return
    }

    setFormError("")
    setLoading(true)

    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 25_000)

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          source: selfDiagnosis ? "self-diagnosis" : inquirySource,
          website: formData.get("website"),
          name: formData.get("name"),
          company: formData.get("company"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          category: formData.get("category"),
          services: formData.getAll("services"),
          salesStatus: formData.get("salesStatus"),
          monthlyRevenue: formData.get("monthlyRevenue"),
          budget: formData.get("budget"),
          startTiming: formData.get("startTiming"),
          channels: formData.get("channels"),
          goal: formData.get("goal"),
          detail: formData.get("detail"),
          selfDiagnosis: selfDiagnosis || undefined,
          contentContext: contentContext || undefined,
          consent: true,
        }),
      })
      const result = (await response.json()) as {
        ok: boolean
        id?: string
        calendarUrl?: string
        kakaoUrl?: string
        message?: string
        recommendedArticles?: RecommendedInsight[]
      }

      if (!response.ok || !result.ok || !result.calendarUrl || !result.kakaoUrl) {
        setFormError(
          result.message ||
            `전송에 실패했습니다. 잠시 후 다시 시도해주세요. (오류 코드: ${response.status})`,
        )
        return
      }

      const profile = {
        services: formData.getAll("services") as string[],
        goal: String(formData.get("goal") || ""),
        category: String(formData.get("category") || ""),
      }

      if (result.id) {
        saveInquiryContext({
          id: result.id,
          services: profile.services,
          goal: profile.goal,
          category: profile.category,
          recommendedSlugs: (result.recommendedArticles || []).map((article) => article.slug),
          submittedAt: new Date().toISOString(),
        })
      }

      onSuccess?.({
        id: result.id,
        calendarUrl: result.calendarUrl,
        kakaoUrl: result.kakaoUrl,
        recommendedArticles: result.recommendedArticles,
        profile,
      })
      clearSelfDiagnosis()
      setSelfDiagnosis(null)
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "AbortError"
      setFormError(
        timedOut
          ? "응답 시간이 초과되었습니다. 네트워크 상태를 확인한 뒤 다시 시도해주세요."
          : "전송 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
      )
    } finally {
      window.clearTimeout(timeout)
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {selfDiagnosis && (
        <div className="rounded-2xl border border-[#00B140]/25 bg-[#00B140]/5 p-4">
          <p className="text-sm font-semibold text-[#00B140]">셀프 진단 결과가 함께 전달됩니다</p>
          <pre className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
            {formatSelfDiagnosisSummary(selfDiagnosis)}
          </pre>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <FieldLabel required>이름</FieldLabel>
          <input name="name" required placeholder="담당자 이름" className={fieldClass} />
        </label>
        <label>
          <FieldLabel required>회사명 / 브랜드명</FieldLabel>
          <input name="company" required placeholder="회사명 또는 브랜드명" className={fieldClass} />
        </label>
        <label>
          <FieldLabel required>이메일</FieldLabel>
          <input
            name="email"
            required
            type="email"
            placeholder="이메일"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={fieldClass}
            autoComplete="email"
          />
        </label>
        <label>
          <FieldLabel required>연락처</FieldLabel>
          <input name="phone" required type="tel" autoComplete="tel" placeholder="연락 가능한 번호" className={fieldClass} />
        </label>
      </div>

      <div className="rounded-2xl border border-[#00B140]/20 bg-[#00B140]/5 p-4">
        <p className="text-sm font-semibold text-[#00B140]">상담 전 확인사항</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          아래 정보가 구체적일수록 일본 진출 가능성과 우선순위를 빠르게 판단할 수 있습니다.
        </p>
      </div>

      <label>
        <FieldLabel required>제품/카테고리</FieldLabel>
        <input
          name="category"
          required
          placeholder="예: 스킨케어, 건강식품, 패션잡화"
          className={fieldClass}
        />
      </label>

      <div className="rounded-lg border border-border p-4">
        <FieldLabel required>필요한 서비스 (복수 선택 가능)</FieldLabel>
        <div className="grid gap-2 sm:grid-cols-2">
          {serviceOptions.map((service) => (
            <label key={service} className="flex items-start gap-2 text-sm leading-snug">
              <input type="checkbox" name="services" value={service} className="mt-0.5" />
              <span>{service}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <FieldLabel required>현재 판매 상태</FieldLabel>
          <select name="salesStatus" required className={fieldClass} defaultValue="">
            <option value="" disabled>선택해주세요</option>
            <option>아직 출시 전 / 준비 중</option>
            <option>국내 판매 중</option>
            <option>국내에서 매출 검증 완료</option>
            <option>일본 입점 준비 중</option>
            <option>일본 채널 운영 중</option>
          </select>
        </label>

        <label>
          <FieldLabel>최근 월 매출 규모</FieldLabel>
          <select name="monthlyRevenue" className={fieldClass} defaultValue="">
            <option value="" disabled>선택해주세요</option>
            <option>아직 매출 없음</option>
            <option>월 1,000만원 미만</option>
            <option>월 1,000만~5,000만원</option>
            <option>월 5,000만~1억원</option>
            <option>월 1억원 이상</option>
          </select>
        </label>

        <label>
          <FieldLabel>일본 운영 가능 예산</FieldLabel>
          <select name="budget" className={fieldClass} defaultValue="">
            <option value="" disabled>선택해주세요</option>
            <option>월 100만원 미만</option>
            <option>월 100만~300만원</option>
            <option>월 300만~700만원</option>
            <option>월 700만~1,500만원</option>
            <option>월 1,500만원 이상</option>
          </select>
        </label>

        <label>
          <FieldLabel>희망 시작 시점</FieldLabel>
          <select name="startTiming" className={fieldClass} defaultValue="">
            <option value="" disabled>선택해주세요</option>
            <option>즉시 시작 가능</option>
            <option>1개월 이내</option>
            <option>3개월 이내</option>
            <option>일정 미정 / 정보 수집 단계</option>
          </select>
        </label>
      </div>

      <label>
        <FieldLabel>현재/희망 판매 채널</FieldLabel>
        <select name="channels" className={fieldClass} defaultValue="">
          <option value="" disabled>선택해주세요</option>
          <option>자사몰</option>
          <option>라쿠텐</option>
          <option>Qoo10</option>
          <option>Amazon Japan</option>
          <option>오프라인/도매</option>
          <option>아직 없음 / 미정</option>
          <option>상담 필요</option>
        </select>
      </label>

      <label>
        <FieldLabel required>가장 중요한 목표</FieldLabel>
        <select name="goal" required className={fieldClass} defaultValue="">
          <option value="" disabled>선택해주세요</option>
          <option>일본 시장 진입 가능성 검토</option>
          <option>라쿠텐/Qoo10/Amazon 매출 확대</option>
          <option>SNS 인지도와 브랜드 신뢰 확보</option>
          <option>리뷰 체험단/커뮤니티 리뷰 확보</option>
          <option>물류·정산·법인 등 운영 기반 구축</option>
          <option>전체 일본 판매 구조 설계</option>
        </select>
      </label>

      <label>
        <FieldLabel>추가 문의 내용</FieldLabel>
        <textarea
          name="detail"
          value={detail}
          onChange={(event) => setDetail(event.target.value)}
          placeholder="현재 고민, 목표 매출, 보유 자료, 참고 브랜드, 희망 일정 등을 자유롭게 적어주세요."
          className="min-h-28 rounded-lg border border-input bg-background p-3 text-sm shadow-xs outline-none transition focus-visible:ring-2 focus-visible:ring-[#00B140]/30"
        />
      </label>

      <label className="text-sm leading-relaxed">
        <input type="checkbox" name="consent" className="mr-2" />
        개인정보 수집 및 이용에 동의합니다. <span className="font-bold text-[#00B140]">(필수)</span>{" "}
        <a
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#00B140] underline"
        >
          (내용 보기)
        </a>
      </label>

      {formError && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn-brand w-full py-3.5 disabled:opacity-60"
      >
        {loading ? "전송 중..." : submitLabel}
      </button>
    </form>
  )
}
