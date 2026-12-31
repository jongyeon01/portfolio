"use client";

import "./globals.css";

// 루트 layout을 대체하므로 html과 body를 직접 갖고, next/font 변수는 쓸 수 없다
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="ko">
      <body className="wrap py-section">
        <h1 className="mb-6 text-h1 font-semibold">문제가 발생했습니다</h1>
        {error.digest && (
          <p className="mb-6 text-small text-text-muted">{error.digest}</p>
        )}
        <button
          type="button"
          onClick={retry}
          className="min-h-(--bankan-button-height) cursor-pointer border border-text px-6 text-[length:var(--bankan-button-font-size)] leading-7 font-semibold"
        >
          다시 시도
        </button>
      </body>
    </html>
  );
}
