import type { Metadata } from "next";
import { Geist_Mono, Newsreader } from "next/font/google";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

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
  title: "김종연 포트폴리오",
  description: "프로덕트 엔지니어 김종연의 포트폴리오",
};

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
      <body className="antialiased">{children}</body>
    </html>
  );
}
