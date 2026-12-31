import type { Metadata } from "next"

import { LegalPage } from "@/components/legal-page"

export const metadata: Metadata = {
  title: "이용약관 | CollaboTicket",
  description: "콜라보티켓 웹사이트와 관련 서비스 이용에 관한 권리, 의무, 책임사항을 안내합니다.",
  alternates: { canonical: "/terms" },
}

export default function TermsPage() {
  return (
    <LegalPage title="이용약관">
      <p>
        본 이용약관은 콜라보티켓(이하 “회사”)이 제공하는 웹사이트 및 관련 서비스의 이용과 관련하여 회사와 이용자 간의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.
      </p>
      <section>
        <h2 className="text-lg font-bold">제1조 (목적)</h2>
        <p className="mt-2">본 약관은 회사가 운영하는 웹사이트 및 관련 서비스를 이용함에 있어 회사와 이용자의 권리·의무 및 책임사항을 규정합니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">제2조 (정의)</h2>
        <p className="mt-2">“서비스”란 회사가 제공하는 일본 시장 진출 전략, 마케팅 컨설팅, 웨비나, 콘텐츠 제공 등의 제반 서비스를 의미합니다. “이용자”란 본 웹사이트에 접속하여 서비스를 이용하는 모든 개인 및 법인을 의미합니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">제3조 (약관의 효력 및 변경)</h2>
        <p className="mt-2">본 약관은 웹사이트에 게시함으로써 효력이 발생합니다. 회사는 관련 법령을 위반하지 않는 범위에서 본 약관을 변경할 수 있으며, 변경 시 홈페이지를 통해 공지합니다. 변경된 약관은 공지 시점부터 효력이 발생합니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">제4조 (서비스의 제공)</h2>
        <p className="mt-2">회사는 일본 시장 진출 전략 수립, 인플루언서 마케팅 기획 및 실행, 웨비나 및 세미나 운영, 시장 조사 및 데이터 분석, 기타 회사가 정하는 마케팅 관련 서비스를 제공합니다. 회사는 서비스의 내용 및 제공 방식을 변경할 수 있습니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">제5조 (서비스 이용)</h2>
        <p className="mt-2">이용자는 회사가 정한 절차에 따라 상담 신청 또는 웨비나 신청을 할 수 있습니다. 회사는 상담 일정 조율 및 서비스 제공을 위해 이용자의 연락처로 연락할 수 있습니다. 회사는 허위 정보 제공, 부정 이용 등의 경우 서비스 제공을 제한할 수 있습니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">제6조 (이용자의 의무)</h2>
        <p className="mt-2">이용자는 타인의 개인정보 도용, 허위 정보 입력, 회사의 지식재산권 침해, 서비스 운영을 방해하는 행위, 기타 관련 법령에 위반되는 행위를 하여서는 안 됩니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">제7조 (지식재산권)</h2>
        <p className="mt-2">웹사이트 내 모든 콘텐츠(텍스트, 자료, 이미지, 리포트 등)의 저작권은 회사에 귀속됩니다. 이용자는 회사의 사전 동의 없이 콘텐츠를 무단 복제, 배포, 상업적 이용할 수 없습니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">제8조 (면책조항)</h2>
        <p className="mt-2">회사는 천재지변, 시스템 장애 등 불가항력적 사유로 인한 서비스 중단에 대해 책임을 지지 않습니다. 회사는 이용자가 제공한 정보의 정확성에 대해 보증하지 않습니다. 회사가 제공하는 전략, 자료 및 분석은 참고 자료이며, 최종 의사결정에 대한 책임은 이용자에게 있습니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">제9조 (계약 및 유료 서비스)</h2>
        <p className="mt-2">유료 서비스의 경우 별도의 계약 또는 견적서를 통해 조건이 정해집니다. 계약 조건은 개별 합의에 따릅니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">제10조 (분쟁 해결)</h2>
        <p className="mt-2">본 약관과 관련하여 발생한 분쟁은 대한민국 법령에 따르며, 관할 법원은 대한민국 법원으로 합니다.</p>
      </section>
      <p>부칙: 본 약관은 2024년 1월 1일부터 시행됩니다.</p>
    </LegalPage>
  )
}
