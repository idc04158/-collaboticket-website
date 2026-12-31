"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"

import { kakaoChannelUrl } from "@/lib/contact-links"
import { materialsInterestOptions, materialsNotice } from "@/lib/pricing-lead"

const fieldClass =
  "w-full rounded-lg border border-input bg-background p-3 text-sm shadow-xs outline-none transition focus-visible:ring-2 focus-visible:ring-[#00B140]/30"

export function MaterialsRequestForm() {
  const [interests, setInterests] = useState<string[]>([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  function toggleInterest(option: string) {
    setInterests((prev) => (prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = (key: string) => String(form.get(key) ?? "").trim()

    if (value("website")) return

    if (!value("name") || !value("company") || !value("email")) {
      setError("이름, 회사/브랜드, 이메일을 입력해 주세요.")
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email"))) {
      setError("이메일 형식을 확인해 주세요.")
      return
    }

    if (interests.length === 0) {
      setError("관심 영역을 1개 이상 선택해 주세요.")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "materials-request",
          website: value("website"),
          name: value("name"),
          company: value("company"),
          email: value("email"),
          services: interests,
        }),
      })
      const result = (await response.json()) as { ok?: boolean; message?: string }
      if (!response.ok || !result.ok) {
        setError(result.message || "요청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.")
        return
      }
      setDone(true)
    } catch {
      setError("요청을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.")
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-brand/20 bg-brand/5 p-6">
        <h3 className="text-lg font-bold">자료 요청이 접수되었습니다</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          영업일 1~2일 안에 서비스 소개서와 범위별 단가표를 이메일로 보내 드립니다. 급하시면 카카오톡으로 질문해 주세요.
        </p>
        <a
          href={kakaoChannelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex rounded-xl bg-[#FEE500] px-4 py-2.5 text-sm font-bold text-[#191919]"
        >
          카카오톡으로 질문
        </a>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <label className="block text-sm font-semibold">
        이름
        <input name="name" required autoComplete="name" className={`${fieldClass} mt-1.5`} />
      </label>
      <label className="block text-sm font-semibold">
        회사/브랜드
        <input name="company" required autoComplete="organization" className={`${fieldClass} mt-1.5`} />
      </label>
      <label className="block text-sm font-semibold">
        이메일
        <input name="email" type="email" required autoComplete="email" className={`${fieldClass} mt-1.5`} />
      </label>

      <fieldset>
        <legend className="text-sm font-semibold">관심 영역</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {materialsInterestOptions.map((option) => (
            <label key={option} className="flex items-start gap-2 rounded-lg border border-border px-3 py-2 text-sm">
              <input
                type="checkbox"
                checked={interests.includes(option)}
                onChange={() => toggleInterest(option)}
                className="mt-0.5"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {materialsNotice}{" "}
        <Link href="/privacy" className="font-medium text-brand underline-offset-4 hover:underline">
          개인정보처리방침
        </Link>
      </p>

      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={loading} className="btn-brand px-6 py-3 text-sm disabled:opacity-60">
          {loading ? "보내는 중..." : "단가표·소개서 받기"}
        </button>
        <a
          href={kakaoChannelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-xl bg-[#FEE500] px-6 py-3 text-sm font-bold text-[#191919]"
        >
          카카오톡으로 질문
        </a>
      </div>
    </form>
  )
}
