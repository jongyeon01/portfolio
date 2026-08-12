import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * 전면 허용 (§7 Phase 6-13).
 *
 * sitemap.ts가 생기면서(2026-08-12, Search Console 등록) 여기서 가리킨다 —
 * 크롤러가 robots.txt만 보고도 사이트맵을 찾을 수 있어야 한다.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
