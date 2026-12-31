import { NextResponse } from "next/server"

import { calendarBookingUrl, kakaoChannelUrl } from "@/lib/contact-links"
import { pushLeadToCountSelf } from "@/lib/countself-lead"
import { notifyDiscordContact } from "@/lib/discord"
import { recommendInsightSlugsForInquiry } from "@/lib/inquiry-recommendations"
import { appendIntelligenceEvent } from "@/lib/intelligence-events"
import { getInsightBySlug } from "@/lib/insights"
import { clientIp, rateLimit, readJsonBody } from "@/lib/public-request-guard"
import {
  formatInquiryMessage,
  saveInquiry,
  type InquiryContentContext,
  type InquiryInput,
  type SelfDiagnosisInput,
} from "@/lib/inquiries"

export const runtime = "nodejs"

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function asStringArray(value: unknown) {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean)
}

function asContentContext(value: unknown): InquiryContentContext | undefined {
  if (!value || typeof value !== "object") return undefined
  const body = value as Record<string, unknown>
  const slug = asString(body.slug)
  if (!slug) return undefined
  return {
    slug,
    title: asString(body.title) || undefined,
    checkedItems: asStringArray(body.checkedItems),
    progress: asString(body.progress) || `${asStringArray(body.checkedItems).length}/?`,
    step: asString(body.step) || "action-checklist",
    source: asString(body.source) || "insight-action",
  }
}

function asSelfDiagnosis(value: unknown): SelfDiagnosisInput | undefined {
  if (!value || typeof value !== "object") return undefined

  const body = value as Record<string, unknown>
  const enteredJapan =
    typeof body.enteredJapan === "boolean" ? body.enteredJapan : body.enteredJapan === null ? null : undefined

  const result: SelfDiagnosisInput = {
    enteredJapan,
    concern: asString(body.concern) || undefined,
    preStage: asString(body.preStage) || undefined,
    preInterest: asString(body.preInterest) || undefined,
    completedAt: asString(body.completedAt) || undefined,
  }

  if (
    result.enteredJapan === undefined &&
    !result.concern &&
    !result.preStage &&
    !result.preInterest &&
    !result.completedAt
  ) {
    return undefined
  }

  return result
}

function validateInquiry(body: Record<string, unknown>): InquiryInput | null {
  const source = asString(body.source) || "homepage"
  const isMaterialsRequest = source === "materials-request"

  const input: InquiryInput = {
    name: asString(body.name),
    company: asString(body.company),
    email: asString(body.email),
    phone: asString(body.phone) || (isMaterialsRequest ? "-" : ""),
    category: asString(body.category) || (isMaterialsRequest ? "자료 요청" : ""),
    services: asStringArray(body.services),
    salesStatus: asString(body.salesStatus) || (isMaterialsRequest ? "자료 요청" : ""),
    monthlyRevenue: asString(body.monthlyRevenue),
    budget: asString(body.budget),
    startTiming: asString(body.startTiming),
    channels: asString(body.channels),
    goal: asString(body.goal) || (isMaterialsRequest ? "단가표·소개서 요청" : ""),
    detail: asString(body.detail) || (isMaterialsRequest ? `관심 영역: ${asStringArray(body.services).join(", ")}` : ""),
    source,
    selfDiagnosis: asSelfDiagnosis(body.selfDiagnosis),
    contentContext: asContentContext(body.contentContext),
  }

  const required = isMaterialsRequest
    ? [input.name, input.company, input.email]
    : [input.name, input.company, input.email, input.phone, input.category, input.salesStatus, input.goal]

  if (required.some((item) => !item) || input.services.length === 0) {
    return null
  }

  if (isMaterialsRequest && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
    return null
  }

  return input
}

function formatSelfDiagnosisSummary(selfDiagnosis?: SelfDiagnosisInput) {
  if (!selfDiagnosis) return ""

  const lines: string[] = []
  if (selfDiagnosis.enteredJapan === true) lines.push("일본 진출: 진행 중")
  if (selfDiagnosis.enteredJapan === false) lines.push("일본 진출: 준비/검토 단계")
  if (selfDiagnosis.concern) lines.push(`주요 고민: ${selfDiagnosis.concern}`)
  if (selfDiagnosis.preStage) lines.push(`현재 단계: ${selfDiagnosis.preStage}`)
  if (selfDiagnosis.preInterest) lines.push(`관심 영역: ${selfDiagnosis.preInterest}`)

  return lines.join("\n")
}

const EMAIL_TIMEOUT_MS = 4_000

async function sendEmail({ to, subject, text }: { to: string; subject: string; text: string }) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.CONTACT_FROM_EMAIL || "CollaboTicket <onboarding@resend.dev>"

  if (!apiKey) return false

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), EMAIL_TIMEOUT_MS)

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, text }),
      signal: controller.signal,
    })
    return response.ok
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

function buildCustomerConfirmation(inquiry: InquiryInput, inquiryMessage: string) {
  if (inquiry.source === "en-landing") {
    return {
      to: inquiry.email,
      subject: "We received your inquiry - CollaboTicket",
      text: [
        `Hi ${inquiry.name},`,
        "",
        "Thank you for contacting CollaboTicket. Our team will review your inquiry and reply by email.",
        "If you would like to book a call in the meantime, please choose a time here:",
        "",
        calendarBookingUrl,
        "",
        "CollaboTicket",
        "partner@collaboticket.com",
      ].join("\n"),
    }
  }

  return {
    to: inquiry.email,
    subject: "CollaboTicket 상담 신청이 접수되었습니다.",
    text: [
      `${inquiry.name}님, 상담 신청이 접수되었습니다.`,
      "",
      "문의 내용을 확인한 뒤 연락드리겠습니다.",
      "먼저 편한 상담 시간을 예약하고 싶으시면 아래 링크에서 일정을 선택해주세요.",
      "",
      calendarBookingUrl,
      "",
      "가볍게 카카오톡으로 상담하고 싶으시면 아래 채널로 문의해주세요.",
      kakaoChannelUrl,
      "",
      "접수 내용",
      inquiryMessage,
    ].join("\n"),
  }
}

const CONTACT_BODY_LIMIT = 32_000
const CONTACT_RATE_LIMIT = 8
const CONTACT_RATE_WINDOW_MS = 10 * 60 * 1000

export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody(request, CONTACT_BODY_LIMIT)
    if (!parsed.ok) {
      const message = parsed.status === 413 ? "문의 내용이 너무 깁니다." : "잘못된 요청입니다."
      return NextResponse.json({ ok: false, message }, { status: parsed.status })
    }

    const body = parsed.body
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ ok: false, message: "잘못된 요청입니다." }, { status: 400 })
    }

    const isEnglish = asString((body as Record<string, unknown>).source) === "en-landing"
    if (!rateLimit(`contact:${clientIp(request)}`, CONTACT_RATE_LIMIT, CONTACT_RATE_WINDOW_MS)) {
      return NextResponse.json(
        {
          ok: false,
          message: isEnglish
            ? "Too many requests. Please try again in a few minutes."
            : "요청이 너무 많습니다. 잠시 후 다시 시도해주세요.",
        },
        { status: 429 },
      )
    }

    if (asString((body as Record<string, unknown>).website)) {
      return NextResponse.json({ ok: true, calendarUrl: calendarBookingUrl, kakaoUrl: kakaoChannelUrl })
    }

    const inquiryInput = validateInquiry(body as Record<string, unknown>)
    if (!inquiryInput) {
      return NextResponse.json({ ok: false, message: "필수 항목을 확인해주세요." }, { status: 400 })
    }

    let inquiry
    try {
      inquiry = await saveInquiry(inquiryInput)
    } catch (error) {
      console.error("[contact] saveInquiry failed:", error)
      const message =
        inquiryInput.source === "en-landing"
          ? "We could not save your inquiry. Please try again in a moment."
          : "접수 저장에 실패했습니다. 잠시 후 다시 시도해주세요."
      return NextResponse.json({ ok: false, message }, { status: 500 })
    }

    const inquiryMessage = formatInquiryMessage(inquiryInput)
    const selfDiagnosisSummary = formatSelfDiagnosisSummary(inquiryInput.selfDiagnosis)
    const internalEmail = process.env.CONTACT_INTERNAL_EMAIL

    const recommendedSlugs = recommendInsightSlugsForInquiry(inquiryInput)
    const recommendedArticles = recommendedSlugs
      .map((slug) => {
        const insight = getInsightBySlug(slug)
        if (!insight) return null
        return { slug, title: insight.meta.title }
      })
      .filter((item): item is { slug: string; title: string } => Boolean(item))

    const notifications = Promise.allSettled([
      pushLeadToCountSelf({
        company: inquiryInput.company,
        name: inquiryInput.name,
        email: inquiryInput.email,
        phone: inquiryInput.phone,
        source: inquiryInput.source,
        notes: inquiryMessage,
        occurredAt: inquiry.createdAt,
      }),
      notifyDiscordContact({
        id: inquiry.id,
        message: inquiryMessage,
        selfDiagnosisSummary,
        source: inquiryInput.source,
      }),
      internalEmail
        ? sendEmail({
            to: internalEmail,
            subject: `[CollaboTicket 문의] ${inquiryInput.company} / ${inquiryInput.name}`,
            text: `${inquiryMessage}\n\nCRM ID: ${inquiry.id}`,
          })
        : Promise.resolve(false),
      inquiryInput.source === "materials-request"
        ? Promise.resolve(false)
        : sendEmail(buildCustomerConfirmation(inquiryInput, inquiryMessage)),
    ])

    // Never block the user response on Discord/Resend latency.
    void notifications.catch((error) => {
      console.error("[contact] notification side effects failed:", error)
    })

    try {
      await appendIntelligenceEvent({
        at: new Date().toISOString(),
        visitorId: "server",
        inquiryId: inquiry.id,
        event: "contact_submit",
        funnel: inquiryInput.selfDiagnosis ? "contact" : "organic",
        path: "/contact",
        meta: {
          source: inquiryInput.source,
          goal: inquiryInput.goal,
          services: inquiryInput.services,
          recommendedSlugs,
          selfDiagnosis: inquiryInput.selfDiagnosis,
        },
      })
    } catch (error) {
      console.error("[contact] intelligence log failed:", error)
    }

    return NextResponse.json({
      ok: true,
      id: inquiry.id,
      calendarUrl: calendarBookingUrl,
      kakaoUrl: kakaoChannelUrl,
      recommendedArticles,
    })
  } catch (error) {
    console.error("[contact] unexpected error:", error)
    return NextResponse.json({ ok: false, message: "전송 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요." }, { status: 500 })
  }
}
