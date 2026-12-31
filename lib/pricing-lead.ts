export const materialsRequestPath = "/materials"

export const materialsBadgeLabel = "자료로 안내(범위별 단가표)"

export const entranceOffers = [
  {
    name: "일본 구매 리뷰 체험단",
    price: "1건 18,000원~",
    note: "최소 10건",
  },
  {
    name: "일본 시장성 진단",
    price: "199,000원~",
    note: "입구 상품 시작가",
  },
] as const

export const corePlanCriteria = [
  "CS 포함 여부",
  "SKU 5 / 10 / 초과 10만 원·건",
] as const

export const materialsInterestOptions = [
  "오픈마켓 입점·운영",
  "리뷰·체험단",
  "인플루언서 시딩",
  "번역·상세페이지",
  "시장 진단·정부지원 증빙",
  "아직 모르겠음",
] as const

export const materialsNotice =
  "보내드리는 자료: 서비스 소개서(PDF)·2027 범위별 단가표(PDF). 광고성 메일은 따로 보내지 않습니다."
