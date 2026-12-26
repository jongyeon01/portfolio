import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel이 붙이는 filename="portfolio.pdf"가 링크의 download 이름보다 우선하므로 헤더로 이름을 정한다
  headers: async () => [
    {
      source: "/portfolio.pdf",
      headers: [
        {
          key: "Content-Disposition",
          value: `attachment; filename="portfolio.pdf"; filename*=UTF-8''${encodeURIComponent("김종연_포트폴리오.pdf")}`,
        },
      ],
    },
  ],
};

export default nextConfig;
