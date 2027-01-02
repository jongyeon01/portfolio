import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ExternalLink } from "./icons";

/** Hover에서 글자 밑줄 없이 하단선만 강조색으로 바뀐다(BDR-20261217-EDITORIAL-LINK-HOVER) */
export default function EditorialLink({
  href,
  label,
  fluid,
  transitionTypes,
  children,
}: {
  href: string;
  /** 같은 문구의 링크가 여러 개일 때 대상을 구분하는 이름 */
  label?: string;
  /** 넓은 화면(1440px부터)에서 글자와 너비가 커진다 */
  fluid?: boolean;
  /** 이 링크로 이동할 때 재생할 화면 전환의 종류 */
  transitionTypes?: string[];
  children: ReactNode;
}) {
  const external = href.startsWith("http");
  const Icon = external ? ExternalLink : ArrowRight;
  return (
    <Link
      href={href}
      transitionTypes={transitionTypes}
      aria-label={label && (external ? `${label} (새 탭)` : label)}
      {...(external && { target: "_blank", rel: "noreferrer" })}
      className={`group inline-flex min-h-(--bankan-link-height) min-w-32 items-center justify-between gap-3 border-b border-text font-semibold transition-colors hover:border-accent motion-reduce:transition-none ${fluid ? "text-web-link md:min-w-(--web-link-width)" : "text-[length:var(--bankan-link-font-size)] leading-7 md:min-w-36"}`}
    >
      {children}
      <Icon className="nudge size-5 shrink-0 text-accent" />
    </Link>
  );
}
