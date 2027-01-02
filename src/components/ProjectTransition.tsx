import { type ReactNode, ViewTransition } from "react";

/** 홈의 프로젝트를 열고 닫는 이동. 이 종류를 단 링크에서만 전환이 재생된다 */
export const OPEN = ["project-open"];
export const CLOSE = ["project-close"];

/** 홈과 상세가 같은 파일을 받아야 전환이 끝날 때 이미지가 늦게 튀어나오지 않는다 */
export const PHOTO_SIZES =
  "(min-width: 1024px) 66vw, (min-width: 768px) 62vw, 100vw";

const classes = (name: string) => ({
  "project-open": `${name}-open`,
  "project-close": `${name}-close`,
  default: "none",
});

/** 홈과 상세의 대표 이미지를 하나로 잇는다. 움직임은 globals.css의 ::view-transition-*에 있다 */
export function PhotoTransition({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  return (
    <ViewTransition
      name={`project-${slug}`}
      share={classes("photo")}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}

/** 이미지를 뺀 나머지 화면. layout은 이동해도 남아 있어 page마다 감싼다 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={classes("page")}
      exit={classes("page")}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
