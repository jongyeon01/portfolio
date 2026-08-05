import { ImageResponse } from "next/og";
import { profile, statement } from "@/data/profile";
import { OG_COLOR, OG_SIZE } from "@/lib/site";

/**
 * 루트 OG 카드 (§7 Phase 6-13).
 *
 * 대표 이미지가 아니라 **Hero 스테이트먼트 타이포그래피**로 굽는다 —
 * 프로젝트 이미지는 아직 자리표시자이고 문구는 확정된 콘텐츠라, 이미지가
 * 교체돼도 이 카드는 그대로 유효하다. 상세 라우트는 대표 이미지를 쓴다(§6.4).
 *
 * 폰트를 네트워크에서 받지 않는다 — 빌드가 네트워크에 의존하면 오프라인·
 * 방화벽 환경에서 배포가 깨진다. satori 기본 산세로 굽고, 디스플레이 서체는
 * 브랜드 에셋이 확정되면 폰트 파일을 동봉해 붙인다.
 */
export const alt = `${profile.name} — ${profile.role}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          backgroundColor: OG_COLOR.bg,
          color: OG_COLOR.text,
          padding: "0 80px",
          // 문구가 길어지거나 줄이 늘어도 630px 밖으로 새지 않는다 —
          // satori는 넘친 자식을 캔버스 밖에 그려 이름 줄이 잘려 나간다
          overflow: "hidden",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 6, color: OG_COLOR.muted }}>
          {profile.role}
        </div>

        {/* Hero와 같은 줄 구성 — accent는 정확히 한 줄에만 걸린다(§13.8) */}
        <div style={{ display: "flex", flexDirection: "column", marginTop: 48 }}>
          {statement.map((line) => (
            <div
              key={line.text}
              style={{
                fontSize: 108,
                lineHeight: 1.02,
                letterSpacing: -2,
                fontWeight: 700,
                color: line.accent ? OG_COLOR.accent : OG_COLOR.text,
              }}
            >
              {line.text}
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 56,
            fontSize: 30,
            letterSpacing: 4,
            color: OG_COLOR.muted,
          }}
        >
          {profile.name}
        </div>
      </div>
    ),
    size,
  );
}
