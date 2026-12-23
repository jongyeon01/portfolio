// Next의 중첩 metadata는 openGraph를 병합하지 않고 통째로 바꾼다.
// 상세 페이지도 같은 값을 다시 줘야 해서 한곳에 둔다
export const SITE = {
  name: "김종연 포트폴리오",
  description: "프로덕트 엔지니어 김종연의 포트폴리오",
  locale: "ko_KR",
};

/** 절대 주소의 단일 출처. 명시 설정 → Vercel이 주입한 프로덕션 도메인 → 로컬 순서다 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

// 화면은 멀쩡하고 크롤러만 잘못된 주소를 받는 사고라 빌드 로그에 남긴다.
// 로컬 빌드도 production 모드라 throw하지 않는다
if (
  process.env.NODE_ENV === "production" &&
  siteUrl.startsWith("http://localhost")
) {
  console.warn(
    "[SEO] siteUrl이 localhost입니다. 배포 환경이라면 NEXT_PUBLIC_SITE_URL을 설정하세요.",
  );
}
