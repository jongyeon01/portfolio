import type { Metadata } from "next";
import QRCode from "qrcode";
import { SITE, siteUrl } from "@/lib/site";

// 명함과 발표에 쓰는 도구 페이지라 검색에 노출하지 않는다
export const metadata: Metadata = {
  title: `QR | ${SITE.name}`,
  alternates: { canonical: "/qr" },
  robots: { index: false, follow: false },
};

export default async function QrPage() {
  const svg = await QRCode.toString(siteUrl, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
  });

  return (
    <div className="wrap flex flex-col items-center gap-8 py-section text-center">
      <h1 className="text-h3 font-semibold">포트폴리오 QR 코드</h1>
      {/* 어두운 테마에서도 흰 바탕을 유지한다. 색을 뒤집으면 못 읽는 스캐너가 있다 */}
      <div
        role="img"
        aria-label={`${SITE.name} QR 코드`}
        className="w-[clamp(240px,60vw,420px)] bg-(--bankan-color-neutral-pure-white) p-4"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
}
