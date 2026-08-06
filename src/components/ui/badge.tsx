import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * 데이터 표식(§13.8) — 스택 태그 등.
 *
 * variant가 `accent` 하나뿐인 건 미완성이 아니라 §13.8이 태그 형태를
 * 정확히 하나로 못박았기 때문이다: `border-accent/25` + `bg-accent/[0.07]` +
 * `rounded-[5px]`. **pill(`rounded-full`)과 accent 원색 채움은 금지다.**
 * 두 번째 variant를 만들려면 §13.8을 먼저 고친다.
 *
 * 요소는 `<span>`이다 — 태그가 서는 자리가 `<ul>`이라(ProjectDetail)
 * `<li>` 안에 들어가야 하고, 배지 자신이 목록 항목을 겸하면 안 된다.
 */
export const badgeVariants = cva(
  "inline-block rounded-[5px] border font-mono uppercase",
  {
    variants: {
      variant: {
        accent: "border-accent/25 bg-accent/[0.07] text-text",
      },
      size: {
        sm: "px-2 py-1 text-micro",
      },
    },
    defaultVariants: { variant: "accent", size: "sm" },
  },
);

export type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  );
}
