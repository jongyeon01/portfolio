import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { siteUrl } from "@/lib/site";

// 근거 있는 날짜가 없어 lastModified를 넣지 않는다
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, priority: 1 },
    ...projects.map(({ slug }) => ({
      url: `${siteUrl}/projects/${slug}`,
      priority: 0.7,
    })),
  ];
}
