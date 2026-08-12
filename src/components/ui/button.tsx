import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * 버튼 규격(§13.7 상태 디자인 + §13.8 accent 예산).
 *
 * variant는 취향이 아니라 **accent 예산의 등급**이다. 한 화면에 accent 요소는
 * 최대 3개고 `accent`는 그중 한 자리를 쓴다 — 화면에 두 개 이상 두지 않는다.
 * 원색 채움(`bg-accent`)은 §13.8 금지 항목이라 여기 없다. 틴트가 상한이다.
 *
 * `active:`를 base에 둔 이유: hover는 `(hover: hover)` 기기에서만 발화하므로
 * 터치에는 눌린 표시가 하나도 남지 않는다(§1 Response). transform은 주지
 * 않는다 — Contact COPY 버튼은 GSAP 마그네틱이 x/y를 잡고 있어 충돌한다.
 */
export const buttonVariants = cva(
  "font-mono text-meta uppercase active:opacity-70",
  {
    variants: {
      variant: {
        // 태그·배지와 같은 accent 틴트 규격
        accent:
          "rounded-[5px] border border-accent/25 bg-accent/[0.07] text-text hover:border-accent/50 hover:text-accent",
        // 같은 줄에 accent가 이미 있을 때의 짝. 글자는 본문과 같은 흰색이다 —
        // muted(회색)로 두면 CTA가 배경에 묻힌다(2026-08-12, 사용자 제보).
        // accent 예산은 hover에만 쓴다
        outline:
          "rounded-[5px] border border-text/30 text-text hover:border-accent/50 hover:text-accent",
        // 테두리 없는 텍스트 버튼. 밑줄·마그네틱 같은 자체 어포던스가 있을 때
        bare: "text-text hover:text-accent",
      },
      size: {
        md: "px-6 py-3",
        sm: "px-2 py-1",
        // 여백 없음 — bare가 인라인 텍스트로 설 때
        none: "",
      },
    },
    defaultVariants: { variant: "accent", size: "md" },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>;

/**
 * `<a>`로 세울 때는 이 컴포넌트가 아니라 `buttonVariants()`를 className에
 * 건다(shadcn의 링크 규약). asChild/Slot을 두지 않아 @radix-ui 의존성이 없다.
 */
export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
