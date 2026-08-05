import type { MetadataRoute } from "next";

/**
 * 전면 허용 (§7 Phase 6-13).
 *
 * `sitemap` 필드를 넣지 않는다 — 계획서가 `sitemap.ts`를 명시적으로 제외했다.
 * 라우트가 메인 1개 + 슬러그별 상세뿐이라 사이트맵은 노이즈고,
 * 없는 파일을 여기서 가리키면 크롤러가 404를 받는다.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
  };
}
