import Link from "next/link";
import type { ComponentProps } from "react";
import { ArrowRight } from "./icons";

/** Hover에서 글자 밑줄 없이 하단선만 강조색으로 바뀐다(BDR-20261217-EDITORIAL-LINK-HOVER) */
export default function EditorialLink({
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, "className">) {
  return (
    <Link
      {...props}
      className="inline-flex min-h-11 min-w-32 items-center justify-between gap-3 border-b border-text text-small font-semibold hover:border-accent md:min-w-36"
    >
      {children}
      <ArrowRight className="size-5 shrink-0 text-accent" />
    </Link>
  );
}
