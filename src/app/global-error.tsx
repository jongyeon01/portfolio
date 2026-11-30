"use client";

import "./globals.css";

/**
 * 루트 layout 자체가 깨졌을 때만 뜬다 — layout을 **대체**하므로 자체
 * `<html>`/`<body>`가 필수고, layout이 주던 폰트 변수(`--font-latin` 등)가
 * 없다. 그래서 여기서는 디스플레이 서체를 쓰지 않고 토큰 색만 쓴다.
 * `globals.css`를 직접 import하는 것도 같은 이유다.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="ko">
      <body className="flex min-h-svh flex-col items-center justify-center gap-6 bg-bg px-gutter text-center text-text">
        <p className="text-meta uppercase text-text-muted">FATAL</p>
        <h1 className="text-lead">문제가 발생했습니다</h1>
        {error.digest && (
          <p className="text-micro text-text-muted">{error.digest}</p>
        )}
        <button
          type="button"
          onClick={retry}
          className="rounded-[5px] border border-accent/25 bg-accent/[0.07] px-6 py-3 text-meta uppercase active:opacity-70"
        >
          RETRY
        </button>
      </body>
    </html>
  );
}
