import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";

/**
 * 상세 라우트는 이 배열에서 generateStaticParams로 나온다 — 슬러그가 겹치거나
 * 썸네일 경로가 어긋나면 빌드는 통과하고 배포본에서만 깨진다.
 */
describe("projects 데이터", () => {
  it("슬러그가 유일하다", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("슬러그가 URL에 그대로 쓸 수 있는 형태다", () => {
    for (const p of projects) {
      expect(p.slug).toMatch(/^[a-z0-9][a-z0-9-]*$/);
    }
  });

  it("썸네일 파일이 public에 실재한다", () => {
    for (const p of projects) {
      expect(p.thumbnail.startsWith("/")).toBe(true);
      const abs = join(process.cwd(), "public", p.thumbnail);
      expect(existsSync(abs), `없는 파일: ${p.thumbnail}`).toBe(true);
    }
  });

  // 본문 그림 — src는 있는 것만 실재 검사, alt는 대체 텍스트라 늘 필수
  it("본문 그림: alt가 있고 src 파일이 실재한다", () => {
    for (const p of projects) {
      for (const { media } of p.body) {
        if (!media) continue;
        const shots =
          media.kind === "image" ? [media.shot]
          : media.kind === "compare" ? [media.before, media.after]
          : media.shots;
        for (const shot of shots) {
          expect(shot.alt.trim(), `${p.slug}: 빈 alt`).not.toBe("");
          if (!shot.src) continue;
          expect(shot.src.startsWith("/")).toBe(true);
          expect(existsSync(join(process.cwd(), "public", shot.src)), `없는 파일: ${shot.src}`).toBe(true);
        }
      }
    }
  });

  it("외부 링크가 절대 URL이다", () => {
    for (const p of projects) {
      for (const link of p.links) {
        expect(() => new URL(link.href)).not.toThrow();
      }
    }
  });
});
