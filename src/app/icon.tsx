import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
import { OG_COLOR } from "@/lib/site";

/**
 * 파비콘 — accent 바탕에 이니셜 (§13.8의 "데이터 표식" 용법).
 *
 * `favicon.ico`는 코드로 만들 수 없어(`app-icons.md:171`) 이 생성 아이콘만 둔다.
 * `app/favicon.ico`를 함께 두면 create-next-app 기본 로고가 폴백으로 남는다.
 *
 * 배경을 accent로 채우는 이유: 탭 바에서는 형태보다 색이 먼저 읽힌다.
 * 검정 바탕 + 주황 글자로 하면 어두운 탭 배경에 묻혀 경계가 사라진다.
 *
 * 글자는 `profile.name`의 첫 자다 — 이름이 바뀌면 따라간다.
 */
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: OG_COLOR.accent,
          color: OG_COLOR.bg,
          fontSize: 46,
          fontWeight: 700,
          // 자간을 좁히지 않으면 satori가 글자 오른쪽에 여백을 남겨 중심이 밀린다
          letterSpacing: -2,
        }}
      >
        {profile.name.charAt(0)}
      </div>
    ),
    // 32가 아니라 64로 굽는다 — 고배율 디스플레이의 32px 슬롯에서 1x가 되어
    // 뭉개지는 것을 막는다. 단색 블록이라 용량 차이는 무시할 수준이다
    size,
  );
}
