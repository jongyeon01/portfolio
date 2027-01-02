"use client";

import { useEffect } from "react";

// 돌아가기 전환(450ms)이 끝나기 전에 주소를 바꾸면 라우터가 다시 그려 전환이 끊길 수 있다
const DELAY = 600;

/** 페이지 안의 위치로 이동한 뒤 주소에 남는 해시를 지운다. 링크의 href에는 해시를 그대로 둔다 */
export default function ClearHash() {
  useEffect(() => {
    let timer: number | undefined;

    const schedule = () => {
      window.clearTimeout(timer);
      if (!location.hash) return;
      timer = window.setTimeout(() => {
        history.replaceState(null, "", location.pathname + location.search);
      }, DELAY);
    };

    schedule();

    // next/link는 pushState로 이동해 hashchange가 생기지 않는다.
    // Navigation API가 없는 브라우저에서는 이동만 되고 해시는 남는다
    const { navigation } = window as { navigation?: EventTarget };
    navigation?.addEventListener("currententrychange", schedule);

    return () => {
      window.clearTimeout(timer);
      navigation?.removeEventListener("currententrychange", schedule);
    };
  }, []);

  return null;
}
