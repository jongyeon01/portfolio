import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { buttonVariants } from "@/components/ui/button";
import { SITE, siteUrl } from "@/lib/site";

/**
 * `/qr` — 포트폴리오 URL을 담은 QR 한 장(명함·발표·오프라인용 도구 페이지).
 *
 * **빌드 타임 SVG다.** Server Component라 `qrcode`가 빌드 머신에서 한 번 돌고
 * 결과가 정적 HTML에 굳는다 — 클라이언트 JS 0바이트, 런타임 생성 없음.
 * URL은 `siteUrl` 단일 출처라 도메인이 바뀌면 canonical·OG와 함께 따라온다.
 *
 * **카드는 흰 바탕에 검은 모듈이다** — 다크 배경에 밝은 모듈로 뒤집으면 일부
 * 스캐너가 못 읽는다. QR만은 팔레트 규칙보다 스캔 신뢰성이 우선이다.
 * 검색에 잡힐 페이지가 아니라 noindex이고 sitemap에도 넣지 않는다.
 */
export const metadata: Metadata = {
  title: `QR | ${SITE.name}`,
  robots: { index: false, follow: false },
};

export default async function QrPage() {
  // errorCorrectionLevel M(15% 복원) — 인쇄 흠집 대비, 모듈 수는 과하지 않게
  const svg = await QRCode.toString(siteUrl, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
  });

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 px-gutter text-center">
      <p className="font-mono text-meta uppercase text-text-muted">
        Scan to open
      </p>
      {/* 흰 카드 — SVG는 부모 폭을 채우고 aspect는 자기 viewBox가 잡는다 */}
      <div
        aria-label={`${SITE.name} QR 코드`}
        role="img"
        className="w-[clamp(240px,60vw,420px)] rounded-[5px] bg-text p-4 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <Link href="/" className={buttonVariants({ variant: "outline" })}>
        PORTFOLIO
      </Link>
    </main>
  );
}
