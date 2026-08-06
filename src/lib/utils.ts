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
 * 그래서 커스텀 스케일을 명시적으로 가르친다.
 *
 * **`classGroups`가 아니라 `theme` 키로 등록한다.** Tailwind v4의 `--spacing-*`
 * 하나는 `p-`뿐 아니라 `m-`·`gap-`·`h-`·`inset-` 등 간격 유틸 전체를 만드는데,
 * `classGroups`로 축을 열거하면 빠뜨린 축이 그대로 구멍으로 남는다
 * (실측: `p/px/py/pt/pb/w`만 넣었을 때 `mt-section mt-10`이 둘 다 살아남아
 * 뒤 클래스가 앞을 못 이겼다). `theme.spacing` 한 줄이면 파생 유틸이 다 따라온다.
 *
 * `--font-*`와 `--color-*`는 등록하지 않는다 — 검증 결과 기본 동작이 이미
 * 옳다(`font-display-kr font-normal` 공존, `bg-bg bg-bg-elevated` 덮어쓰기).
 * 패밀리/굵기 그룹이 분리돼 있고, 모르는 `bg-*`·`text-*`는 색으로 떨어진다.
 *
 * **`globals.css`의 `@theme`에 `--spacing-*`·`--text-*`·`--container-*` 토큰을
 * 추가하면 여기도 함께 고친다** — 안 그러면 그 토큰만 다시 먹힌다.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      // §13.5 여백 — --spacing-*
      spacing: ["gutter", "section", "section-end"],
      // §13.3 타입 스케일 — --text-*
      text: [
        "display-hero",
        "display-section",
        "display-item",
        "lead",
        "body",
        "meta",
        "micro",
      ],
      // --container-*
      container: ["content"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
