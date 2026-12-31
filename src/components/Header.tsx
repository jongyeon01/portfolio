"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Close, Download, Menu } from "./icons";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const menu = [
  { href: "/#project", label: "Project", section: "/projects" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

/** 768px 미만에서는 메뉴와 테마 버튼이 햄버거 버튼 안으로 들어간다 */
export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const close = () => setOpen(false);
    // 패널이 본문을 덮으므로 밖을 누르거나 초점이 본문으로 넘어가면 닫는다
    const closeOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    // 넓어지면 버튼이 사라진다. 열린 상태가 남으면 다시 좁혔을 때 저절로 열려 있다
    const desktop = matchMedia("(min-width: 768px)");

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header ref={header} className="relative z-10 border-b border-line">
      <div className="wrap flex min-h-20 items-center justify-between gap-x-6 py-4">
        <Link
          href="/"
          aria-label="BANKAN 홈"
          onClick={() => setOpen(false)}
          className="flex min-h-12 items-center"
        >
          <Logo className="w-32 md:w-37" />
        </Link>
        {/* 아이콘 획이 오른쪽 여백선에 맞도록 버튼 안쪽 여백만큼 당긴다 */}
        <button
          ref={button}
          id="menu-button"
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setOpen(!open)}
          className="-mr-3 inline-flex size-(--bankan-icon-button-height) cursor-pointer items-center justify-center md:hidden"
        >
          {open ? <Close className="size-6" /> : <Menu className="size-6" />}
        </button>
        <div
          id="site-menu"
          className={`${open ? "block" : "hidden"} max-md:absolute max-md:inset-x-0 max-md:top-full max-md:border-y max-md:border-line max-md:bg-bg md:block`}
        >
          <div className="max-md:wrap menu-fade max-md:pb-6 md:flex md:items-center md:gap-x-6">
            <nav aria-label="주요 메뉴">
              <ul className="md:flex md:gap-8" lang="en">
                {menu.map(({ href, label, section }) => (
                  <li key={href} className="max-md:border-b max-md:border-line">
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      aria-current={
                        section && pathname.startsWith(section)
                          ? "true"
                          : undefined
                      }
                      className="flex min-h-14 items-center border-b-2 border-transparent text-body hover:underline hover:underline-offset-4 aria-[current]:border-accent aria-[current]:font-semibold md:min-h-12 md:min-w-12 md:text-small forced-colors:not-aria-[current]:border-[Canvas]"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {/* 음수 여백은 아이콘 획을 바깥 여백선에 맞춘다 */}
            <div className="flex max-md:mt-6 max-md:-ml-3 md:-mr-3">
              <ThemeToggle />
              {/* 파일은 npm run pdf가 만든다 */}
              <a
                href="/portfolio.pdf"
                download="김종연_포트폴리오.pdf"
                aria-label="포트폴리오 PDF 내려받기"
                title="PDF 내려받기"
                className="grid size-(--bankan-icon-button-height) place-items-center hover:text-accent motion-safe:transition motion-safe:active:scale-(--bankan-motion-press-scale)"
              >
                <Download className="size-6" />
              </a>
            </div>
          </div>
        </div>
      </div>
      {/* JS가 없으면 메뉴를 열 수 없으므로 처음부터 펼쳐 둔다 */}
      <noscript>
        <style>{`@media(width<768px){header>.wrap{flex-wrap:wrap}#menu-button{display:none}#site-menu{display:block;position:static;flex:none;width:100vw;margin:16px -20px -17px}}`}</style>
      </noscript>
    </header>
  );
}
