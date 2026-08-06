import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

/**
 * `cn()`은 기본 twMerge가 아니라 extendTailwindMerge다. 기본 twMerge는
 * `@theme`으로 만든 커스텀 유틸을 전부 '색'으로 오인해 조용히 지운다 —
 * 아래 케이스들이 그때 실제로 깨졌던 조합이다.
 */
describe("cn", () => {
  it("타입 규격(text-meta)과 색(text-text-muted)이 공존한다", () => {
    // 기본 twMerge는 여기서 text-meta를 통째로 삼킨다(행간·자간·굵기까지 잃는다)
    const out = cn("text-meta text-text-muted");
    expect(out).toContain("text-meta");
    expect(out).toContain("text-text-muted");
  });

  it("같은 축의 spacing은 뒤가 앞을 이긴다", () => {
    // --spacing-* 하나가 p-/m-/gap-/h-/inset-을 전부 만든다.
    // theme.spacing으로 등록하지 않으면 mt-section이 mt-10과 함께 살아남는다
    expect(cn("mt-section", "mt-10")).toBe("mt-10");
    expect(cn("pt-section", "pt-0")).toBe("pt-0");
  });

  it("커스텀 색 토큰끼리는 뒤가 앞을 덮는다", () => {
    expect(cn("bg-bg", "bg-bg-elevated")).toBe("bg-bg-elevated");
  });

  it("서체와 굵기는 서로 지우지 않는다", () => {
    // Black Han Sans는 400 단일 웨이트라 font-normal을 반드시 함께 건다
    const out = cn("font-display-kr", "font-normal");
    expect(out).toContain("font-display-kr");
    expect(out).toContain("font-normal");
  });
});
