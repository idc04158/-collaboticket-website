import type { Metadata } from "next"

import { LegalPage } from "@/components/legal-page"

export const metadata: Metadata = {
  title: "개인정보처리방침 | CollaboTicket",
  description: "콜라보티켓이 상담·웨비나 신청 과정에서 개인정보를 수집하고 이용하는 기준입니다.",
  alternates: { canonical: "/privacy" },
}

export default function PrivacyPage() {
  return (
    <LegalPage title="개인정보처리방침">
      <p>
        콜라보티켓(이하 “회사”)은 이용자의 개인정보를 중요하게 생각하며, 「개인정보 보호법」 등 관련 법령을 준수합니다. 회사는 다음과 같이 개인정보를 처리하고 있으며, 관련 사항을 안내드립니다.
      </p>
      <section>
        <h2 className="text-lg font-bold">1. 수집하는 개인정보 항목</h2>
        <p className="mt-2">회사는 상담 신청, 웨비나 신청 및 서비스 제공을 위하여 다음과 같은 개인정보를 수집할 수 있습니다.</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>필수 항목: 이름, 회사명, 이메일 주소, 연락처</li>
          <li>선택 항목: 직책, 문의 내용, 관심 서비스 분야</li>
          <li>자동 수집 항목: 접속 IP 정보, 쿠키, 접속 로그, 방문 일시</li>
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-bold">2. 개인정보 수집 및 이용 목적</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>상담 신청 접수 및 일정 조율</li>
          <li>서비스 안내 및 제안서 발송</li>
          <li>웨비나 신청 및 안내</li>
          <li>시장 분석 자료 및 인사이트 제공 (동의 시)</li>
          <li>서비스 개선 및 통계 분석</li>
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-bold">3. 개인정보 보유 및 이용 기간</h2>
        <p className="mt-2">
          회사는 개인정보 수집 및 이용 목적이 달성된 후에는 해당 정보를 지체 없이 파기합니다. 상담 종료 후 최대 3년, 이용자의 삭제 요청 시 즉시 파기, 관계 법령에 따라 보존이 필요한 경우 해당 법령에서 정한 기간 동안 보관할 수 있습니다.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold">4. 개인정보의 제3자 제공</h2>
        <p className="mt-2">
          회사는 원칙적으로 이용자의 개인정보를 외부에 제공하지 않습니다. 이용자가 사전에 동의한 경우와 법령에 의하여 요구되는 경우는 예외로 합니다.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold">5. 개인정보 처리 위탁</h2>
        <p className="mt-2">
          회사는 원활한 서비스 제공을 위하여 이메일 발송 시스템, 클라우드 서버 운영, 웹사이트 호스팅 서비스에 개인정보 처리 업무를 위탁할 수 있습니다. 위탁 계약 시 개인정보 보호 관련 법령을 준수하도록 관리·감독합니다.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold">6. 이용자의 권리 및 행사 방법</h2>
        <p className="mt-2">
          이용자는 언제든지 개인정보 열람, 정정·삭제, 처리 정지, 마케팅 정보 수신 철회를 요청할 수 있습니다. 요청은 이메일로 접수할 수 있으며, 회사는 지체 없이 조치합니다. 문의 이메일: contact@collaboticket.com
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold">7. 쿠키의 운영</h2>
        <p className="mt-2">회사는 이용자에게 보다 나은 서비스 제공을 위해 쿠키를 사용할 수 있습니다. 이용자는 브라우저 설정을 통해 쿠키 저장을 거부할 수 있습니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">8. 개인정보의 안전성 확보 조치</h2>
        <p className="mt-2">회사는 개인정보 접근 제한, 내부 관리 계획 수립, 보안 프로그램 운영 등의 조치를 취하고 있습니다.</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">9. 개인정보 보호책임자</h2>
        <p className="mt-2">상호: 콜라보티켓 · 이메일: contact@collaboticket.com</p>
      </section>
      <section>
        <h2 className="text-lg font-bold">10. 개인정보처리방침의 변경</h2>
        <p className="mt-2">본 개인정보처리방침은 관련 법령 및 회사 정책에 따라 변경될 수 있으며, 변경 시 홈페이지를 통해 공지합니다.</p>
        <p className="mt-2">시행일: 2024년 1월 1일</p>
      </section>
    </LegalPage>
  )
}
