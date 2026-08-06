"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/**
 * 라우트 에러 경계 — 렌더 중 예외를 받아 페이지 대신 이 화면을 띄운다.
 * **Next 16의 두 번째 prop은 `reset`이 아니라 `retry`다**(구버전 문서와 다름).
 * 이벤트 핸들러·비동기 예외는 여기로 오지 않는다 — 그쪽은 각자 처리한다
 * (예: Contact의 클립보드 실패는 자체 onRejected가 삼킨다).
 */
export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  // 리포팅 서비스가 없으므로 콘솔이 유일한 단서다. 디버깅용 로그가 아니라
  // 장애 기록이라 "console.log 제거" 규칙의 대상이 아니다
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 px-gutter text-center">
      <p className="font-mono text-meta uppercase text-text-muted">ERROR</p>
      <h1 className="font-display-kr font-normal text-display-section">
        문제가 발생했습니다
      </h1>
      <p className="text-lead text-text-muted">잠시 후 다시 시도해 주세요.</p>
      <Button onClick={retry}>RETRY</Button>
    </main>
  );
}
