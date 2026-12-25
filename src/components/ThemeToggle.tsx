"use client";

import { useLayoutEffect } from "react";
import { Moon, Sun } from "./icons";

const query = "(prefers-color-scheme: dark)";

function savedTheme() {
  try {
    const saved = localStorage.getItem("theme");
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

function applyTheme() {
  document.documentElement.dataset.theme =
    savedTheme() ?? (matchMedia(query).matches ? "dark" : "light");
}

export default function ThemeToggle() {
  // 개발 모드의 Strict Mode 재마운트가 <html>의 data-theme을 JSX 값으로 되돌려 다시 적용한다.
  // 직접 고른 테마가 없으면 시스템 설정 변경도 따라간다
  useLayoutEffect(() => {
    applyTheme();
    const media = matchMedia(query);
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, []);

  function toggle() {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // 저장이 막혀도 이번 화면의 전환은 유지한다
    }
  }

  // 아이콘과 이름은 CSS가 고른다. 서버는 테마를 몰라 상태로 렌더하면 하이드레이션이 어긋난다.
  // aria-label을 넣으면 테마에 따라 바뀌는 이름을 덮어쓰므로 쓰지 않는다.
  // 음수 여백은 아이콘 획을 바깥 여백선에 맞춘다
  return (
    <button
      type="button"
      onClick={toggle}
      title="화면 색 바꾸기"
      className="grid size-11 cursor-pointer place-items-center hover:text-accent max-md:-ml-3 md:-mr-3 motion-safe:transition motion-safe:active:scale-(--bankan-motion-press-scale)"
    >
      <Moon className="size-5 dark:hidden" />
      <span className="sr-only dark:hidden">다크 모드로 바꾸기</span>
      <Sun className="hidden size-5 dark:block" />
      <span className="sr-only hidden dark:inline">라이트 모드로 바꾸기</span>
    </button>
  );
}
