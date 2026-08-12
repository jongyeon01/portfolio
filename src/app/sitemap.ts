import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { projects } from "@/data/projects";

/**
 * Search Console 제출용 사이트맵(/sitemap.xml).
 * 라우트가 메인 1개 + 슬러그별 상세뿐이라 데이터에서 그대로 전개한다 —
 * URL의 단일 출처는 lib/site.ts(siteUrl)와 data/projects.ts(slug)다.
 * lastModified를 넣지 않는다 — 정적 콘텐츠라 근거 있는 날짜가 없고,
 * 배포 시각을 넣으면 매 배포마다 "전부 갱신됨"으로 거짓 신호를 보낸다.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, priority: 1 },
    ...projects.map((p) => ({
      url: `${siteUrl}/projects/${p.slug}`,
      priority: 0.7,
    })),
  ];
}
