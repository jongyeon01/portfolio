"use client";

import { useLayoutEffect } from "react";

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

  // 라벨은 CSS가 고른다. 서버는 테마를 몰라 상태로 렌더하면 하이드레이션이 어긋난다
  return (
    <button
      type="button"
      onClick={toggle}
      className="min-h-11 cursor-pointer border border-text-muted px-3 text-small font-semibold hover:bg-surface-muted motion-safe:transition-transform motion-safe:active:scale-(--bankan-motion-press-scale)"
    >
      <span className="dark:hidden">다크 모드</span>
      <span className="hidden dark:inline">라이트 모드</span>
    </button>
  );
}
