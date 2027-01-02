import type { Metadata } from "next";
import { Geist_Mono, Newsreader } from "next/font/google";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import ClearHash from "@/components/ClearHash";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { links, profile } from "@/data/profile";
import { SITE, siteUrl } from "@/lib/site";
import SmoothScroll from "@/components/SmoothScroll";

// opsz(광학 크기) 축은 기본으로 빠진다. 없으면 큰 제목도 본문용 뭉툭한 자형으로 나온다
const newsreader = Newsreader({
  axes: ["opsz"],
  subsets: ["latin"],
  variable: "--font-newsreader",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: SITE.name,
  description: SITE.description,
  alternates: { canonical: "/" },
  // 이미지는 opengraph-image.tsx가 채운다. 여기서 또 지정하면 둘 다 나간다
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    url: "/",
    title: SITE.name,
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.name,
    description: SITE.description,
  },
  verification: { google: "F2W0gESLkRXhcEiQabYfJ8ctiCo3pCnfCmD5zA6rEIQ" },
};

// Person은 흩어진 계정을 한 사람으로 묶고, WebSite는 검색 결과의 사이트 이름을 정한다
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    alternateName: profile.nameEn,
    jobTitle: profile.role,
    description: SITE.description,
    url: siteUrl,
    sameAs: links.map((link) => link.href),
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: siteUrl,
  },
];

// 첫 페인트 전에 테마를 정해 깜빡임을 막는다. 저장값이 없으면 시스템 설정을 따른다.
// 저장소 접근이 막힌 환경에서도 시스템 설정은 적용되도록 try 범위를 저장소로 좁힌다
const themeScript = `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // 위 스크립트가 하이드레이션 전에 data-theme을 바꾸므로 이 요소만 경고를 끈다
    <html
      lang="ko"
      data-theme="light"
      className={`${newsreader.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      {/* 브라우저 확장이 하이드레이션 전에 body 속성을 바꾸는 경우가 있어 이 요소만 경고를 끈다 */}
      <body className="antialiased" suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a
          href="#main"
          className="absolute top-2 left-2 z-10 -translate-y-20 bg-text px-6 py-3 text-bg focus:translate-y-0"
        >
          본문으로 건너뛰기
        </a>
        <SmoothScroll />
        <ClearHash />
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
