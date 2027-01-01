/** Home weekly briefing selection + channel labels. @see scripts/insight-content-rules-registry.mjs — id: home-briefing-diversity */
import type { InsightEnriched } from "@/lib/insight-hub"
import { getInsightCategoryLabel } from "@/lib/insight-categories"

const BRIEFING_BUCKET_LABELS: Record<string, string> = {
  yahoo: "Yahoo",
  cosme: "@cosme",
  tiktok: "TikTok",
  rakuten: "Rakuten",
  amazon: "Amazon",
  line: "LINE",
  influencer: "인플루언서",
  logistics: "물류·통관",
  sns: "SNS",
  review: "리뷰",
  beauty: "K-Beauty",
  wellness: "건강기능식품",
  qoo10: "Qoo10",
  market: "시장 분석",
  strategy: "전략",
  glossary: "용어·기초",
}

const BRIEFING_BUCKET_EMOJI: Record<string, string> = {
  yahoo: "🛍️",
  cosme: "💄",
  tiktok: "🎥",
  rakuten: "📈",
  amazon: "📦",
  line: "💬",
  influencer: "👥",
  logistics: "🚚",
  sns: "🎥",
  review: "⭐",
  beauty: "🧴",
  wellness: "💊",
  qoo10: "💄",
  market: "📊",
  strategy: "🎯",
  glossary: "📖",
}

function postHeadline(post: InsightEnriched) {
  return `${post.slug} ${post.title}`.toLowerCase()
}

function categoryTagText(post: InsightEnriched) {
  return [post.category, post.tags.join(" ")].join(" ").toLowerCase()
}

function briefingSignal(post: InsightEnriched) {
  return `${postHeadline(post)} ${categoryTagText(post)}`
}

function hasLineSignal(signal: string) {
  return /\bline\b/.test(signal) || /(^|[^온])라인/.test(signal)
}

export function getBriefingBucket(post: InsightEnriched): string {
  const headline = postHeadline(post)
  const categoryTags = categoryTagText(post)
  const signal = briefingSignal(post)

  if (/용어\s*사전|glossary/.test(signal) || post.tags.some((tag) => /용어/.test(tag))) {
    return "glossary"
  }
  if (/yahoo|paypay|야후|超paypay/.test(signal)) return "yahoo"
  if (/cosme|@cosme|립스|\blips\b/.test(signal)) return "cosme"
  if (/tiktok|틱톡/.test(signal)) return "tiktok"
  if (/rakuten|라쿠텐|楽天/.test(signal)) return "rakuten"
  if (/amazon|아마존|\bfba\b/.test(signal)) return "amazon"
  if (hasLineSignal(signal)) return "line"
  if (/qoo10|메가와리|megawari|큐텐/.test(signal)) return "qoo10"
  if (/k-beauty|kbeauty|뷰티|beauty|화장품/.test(categoryTags)) return "beauty"
  if (/건강|wellness|헬스/.test(categoryTags)) return "wellness"
  if (
    post.category === "Logistics" ||
    /물류|통관|관세|acp|fulfillment/.test(headline)
  ) {
    return "logistics"
  }
  if (post.category === "SNS Marketing" || /\bsns\b|숏폼|ugc/.test(signal)) {
    return "sns"
  }
  if (/influencer|인플루언서/.test(signal)) return "influencer"
  if (post.category === "Review Strategy" || /리뷰|review/.test(headline)) {
    return "review"
  }
  if (post.category === "Market Analysis" || /시장|트렌드|keyword|키워드/.test(signal)) {
    return "market"
  }
  if (post.category === "Strategy" || post.category === "Strategy Guide" || /전략|strategy/.test(signal)) {
    return "strategy"
  }

  return `category:${post.category}`
}

export function getBriefingChannelLabel(post: InsightEnriched): string {
  const bucket = getBriefingBucket(post)
  if (bucket.startsWith("category:")) {
    return getInsightCategoryLabel(post.category)
  }
  return BRIEFING_BUCKET_LABELS[bucket] ?? getInsightCategoryLabel(post.category)
}

export function getBriefingEmoji(post: InsightEnriched): string {
  const bucket = getBriefingBucket(post)
  if (bucket.startsWith("category:")) return "🇯🇵"
  return BRIEFING_BUCKET_EMOJI[bucket] ?? "🇯🇵"
}

const BRIEFING_RECENCY_DAYS = 45

function isWithinBriefingRecency(post: InsightEnriched, newestDate: string) {
  const newest = Date.parse(`${newestDate}T00:00:00Z`)
  const current = Date.parse(`${post.date}T00:00:00Z`)
  if (Number.isNaN(newest) || Number.isNaN(current)) return post.date === newestDate
  return newest - current <= BRIEFING_RECENCY_DAYS * 24 * 60 * 60 * 1000
}

/** Pick latest posts while maximizing category/platform diversity for the home briefing list. */
export function selectDiverseBriefingPosts(posts: InsightEnriched[], limit = 5): InsightEnriched[] {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date))
  const newestDate = sorted[0]?.date
  const picked: InsightEnriched[] = []
  const pickedSlugs = new Set<string>()
  const usedBuckets = new Set<string>()

  const consider = (candidates: InsightEnriched[], uniqueOnly: boolean) => {
    for (const post of candidates) {
      if (picked.length >= limit) break
      if (pickedSlugs.has(post.slug)) continue
      const bucket = getBriefingBucket(post)
      if (uniqueOnly && usedBuckets.has(bucket)) continue
      picked.push(post)
      pickedSlugs.add(post.slug)
      usedBuckets.add(bucket)
    }
  }

  if (newestDate) {
    consider(
      sorted.filter((post) => isWithinBriefingRecency(post, newestDate)),
      true,
    )
  }
  consider(sorted, false)

  return picked.sort((a, b) => b.date.localeCompare(a.date))
}
