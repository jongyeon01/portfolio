import { ArrowUp } from "./icons";

/** 한 화면보다 긴 페이지에만 넣는다. 짧은 페이지에서는 .to-top이 문서 아래로 나가 빈 스크롤이 생긴다 */
export default function BackToTop() {
  return (
    <div className="to-top">
      <a href="#" aria-label="맨 위로">
        <ArrowUp className="size-6 text-accent" />
      </a>
    </div>
  );
}
