import EditorialLink from "@/components/EditorialLink";

export default function NotFound() {
  return (
    <div className="wrap py-section">
      <p className="font-mono text-small text-text-muted">404</p>
      <h1 className="mt-4 mb-6 text-display font-semibold">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="mb-6 text-text-muted">
        주소가 바뀌었거나 삭제된 페이지입니다.
      </p>
      <EditorialLink href="/">홈으로 가기</EditorialLink>
    </div>
  );
}
