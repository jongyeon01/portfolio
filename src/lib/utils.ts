import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * shadcn 규약의 `cn()`. 다만 기본 `twMerge`를 그대로 쓰면 안 된다.
 *
 * tailwind-merge는 자기가 아는 Tailwind 기본 스케일로만 그룹을 가르므로,
 * `@theme`에 새로 만든 유틸을 전부 '색'으로 오인한다 — 실측:
 * `twMerge("text-meta text-text-muted")` → `"text-text-muted"`.
 * **타입 스케일이 통째로 먹힌다.** `text-meta`는 크기만이 아니라 행간·자간·
 * 굵기까지 한 번에 붙이는 유틸이라(§13.3), 색 클래스를 뒤에 겹치는 순간
 * 조용히 규격을 잃는다.
 *
 * 그래서 커스텀 그룹을 명시적으로 가르친다. **globals.css의 `@theme`에
 * 토큰을 추가하면 여기도 함께 고친다** — 안 그러면 그 토큰만 다시 먹힌다.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      // §13.3 타입 스케일 — --text-* 키와 1:1
      "font-size": [
        {
          text: [
            "display-hero",
            "display-section",
            "display-item",
            "lead",
            "body",
            "meta",
            "micro",
          ],
        },
      ],
      // §13.5 여백 토큰 — --spacing-*
      p: [{ p: ["gutter", "section", "section-end"] }],
      px: [{ px: ["gutter"] }],
      py: [{ py: ["section", "section-end"] }],
      pt: [{ pt: ["gutter", "section", "section-end"] }],
      pb: [{ pb: ["gutter", "section", "section-end"] }],
      w: [{ w: ["gutter"] }],
      // --container-content
      "max-w": [{ "max-w": ["content"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
