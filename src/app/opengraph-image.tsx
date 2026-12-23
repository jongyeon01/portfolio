import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.name} · ${profile.role}. ${profile.slogan.join(" ")}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// OG 렌더러는 CSS 변수를 읽지 못해 토큰 값을 옮겨 적는다(design-tokens.css의 라이트 값)
const color = {
  bg: "#F7F6F2",
  text: "#191919",
  muted: "#68645F",
  accent: "#9A542D",
};

export default async function OpengraphImage() {
  // 기본 글꼴에는 한글이 없다. 넘기지 않으면 리눅스 빌드에서만 글자가 깨진다
  const font = await readFile(
    join(
      process.cwd(),
      "node_modules/pretendard/dist/public/static/Pretendard-SemiBold.otf",
    ),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: color.bg,
          color: color.text,
        }}
      >
        <div style={{ fontSize: 32, color: color.muted }}>
          {`${profile.name} · ${profile.role}`}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 104,
            lineHeight: 1.2,
            letterSpacing: "-0.06em",
          }}
        >
          <div>{profile.slogan[0]}</div>
          <div style={{ display: "flex" }}>
            {profile.slogan[1].slice(0, -1)}
            <span style={{ color: color.accent }}>.</span>
          </div>
        </div>
        <div style={{ fontSize: 32 }}>BANKAN</div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Pretendard", data: font, weight: 600, style: "normal" }],
    },
  );
}
