import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

/**
 * 404 — `notFound()`(상세 라우트의 미아 슬러그)와 없는 경로가 함께 온다.
 * 루트 layout 안에서 렌더되므로 폰트·토큰이 그대로 살아 있고,
 * ScrollSmoother는 메인 page.tsx에만 있어 여기는 네이티브 스크롤이다.
 */
export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 px-gutter text-center">
      <p className="font-mono text-meta uppercase text-text-muted">404</p>
      <h1 className="font-display-kr font-normal text-display-section">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="text-lead text-text-muted">
        주소가 바뀌었거나 삭제된 페이지입니다.
      </p>
      <Link href="/" className={buttonVariants()}>
        HOME
      </Link>
    </main>
  );
}
