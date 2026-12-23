"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const menu = [
  { href: "/#work", label: "Work", section: "/projects" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-line">
      <div className="wrap flex min-h-20 flex-wrap items-center justify-between gap-x-6 py-4">
        <Link
          href="/"
          aria-label="BANKAN 홈"
          className="flex min-h-11 items-center"
        >
          <Logo className="w-32 md:w-37" />
        </Link>
        {/* 휴대폰에서는 메뉴가 로고 아래 줄로 내려간다 */}
        <nav
          aria-label="주요 메뉴"
          className="order-1 w-full md:order-0 md:ml-auto md:w-auto"
        >
          <ul className="flex gap-4 md:gap-8" lang="en">
            {menu.map(({ href, label, section }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={
                    section && pathname.startsWith(section) ? "true" : undefined
                  }
                  className="inline-flex min-h-11 min-w-11 items-center border-b-2 border-transparent text-small hover:underline hover:underline-offset-4 aria-[current]:border-accent aria-[current]:font-semibold forced-colors:not-aria-[current]:border-[Canvas]"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
