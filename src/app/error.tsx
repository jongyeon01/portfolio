"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  // 오류 수집 서비스가 없어 콘솔이 유일한 단서다
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="wrap py-section">
      <h1 className="mb-6 text-h1 font-semibold">문제가 발생했습니다</h1>
      <p className="mb-6 text-text-muted">잠시 후 다시 시도해 주세요.</p>
      <button
        type="button"
        onClick={retry}
        className="min-h-(--bankan-button-height) cursor-pointer border border-text px-6 text-[length:var(--bankan-button-font-size)] leading-7 font-semibold hover:bg-surface-muted"
      >
        다시 시도
      </button>
    </div>
  );
}
