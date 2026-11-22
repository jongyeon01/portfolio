import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile, splitAccent, statement } from "@/data/profile";
import { OG_COLOR, OG_SIZE } from "@/lib/site";

// 화면과 같은 Black Han Sans를, 이 카드가 그리는 글자만 남겨 서브셋한 것.
// 원본 975KB → 9.7KB. 재생성 명령은 docs/history.md 참조.
// 서브셋을 재생성하면 이 줄의 날짜도 바꾼다 — 폰트만 바뀌면 og:image 해시가 그대로라 플랫폼 캐시가 안 풀린다(2026-11-22)
//
// **동봉이 필수다.** next/og가 번들하는 폰트는 Geist(라틴 전용) 하나뿐이라
// 한글 글리프가 없다. 로컬 macOS 빌드에서는 시스템 한글 폰트로 폴백해
// 멀쩡히 보이지만, OG는 **빌드 머신에서 굽는** 정적 PNG이고 Vercel은
// 리눅스라 그 폴백이 없다 — 동봉하지 않으면 배포본만 두부가 된다.
//
// 라틴까지 이 폰트로 그린다: fonts를 넘기는 순간 satori의 기본 폰트가
// 대체되므로, 한글만 넣으면 이름·역할 줄이 통째로 사라진다
const displayFont = readFileSync(
  join(process.cwd(), "src/app/og-display-kr.subset.ttf"),
);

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

        {/* Hero와 같은 줄 구성 — accent는 줄마다 단어 하나(splitAccent) */}
        <div style={{ display: "flex", flexDirection: "column", marginTop: 48 }}>
          {statement.map((line) => {
            const [head, word, tail] = splitAccent(line);
            return (
              <div
                key={line.text}
                style={{
                  display: "flex",
                  fontSize: 108,
                  lineHeight: 1.02,
                  letterSpacing: -2,
                  // fontWeight를 올리지 않는다 — Black Han Sans는 400 단일이라
                  // 합성 볼드가 걸려 획이 뭉갠다(화면 쪽 font-normal과 같은 이유)
                  color: OG_COLOR.text,
                }}
              >
                {head}
                <span style={{ color: OG_COLOR.accent }}>{word}</span>
                {/* satori는 flex 자식 끝 공백을 먹는다 — 공백을 보존 */}
                <span style={{ whiteSpace: "pre" }}>{tail}</span>
              </div>
            );
          })}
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
    {
      ...size,
      fonts: [
        { name: "OG Display", data: displayFont, weight: 400, style: "normal" },
      ],
    },
  );
}
