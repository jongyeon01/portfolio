import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { profile, statement } from "@/data/profile";

/**
 * OG 서브셋에 없는 글자는 배포(리눅스)에서만 다른 서체로 섞여 나온다 —
 * 빌드는 통과해서 문구를 바꿀 때 재생성을 두 번 빠뜨렸다.
 */
// TTF cmap(format 4)에서 코드포인트 집합 추출
function cmapCodepoints(buf: Buffer): Set<number> {
  const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const numTables = v.getUint16(4);
  let cmap = -1;
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    if (buf.toString("latin1", rec, rec + 4) === "cmap") cmap = v.getUint32(rec + 8);
  }
  if (cmap < 0) throw new Error("cmap 테이블 없음");
  const out = new Set<number>();
  const n = v.getUint16(cmap + 2);
  for (let i = 0; i < n; i++) {
    const sub = cmap + v.getUint32(cmap + 4 + i * 8 + 4);
    if (v.getUint16(sub) !== 4) continue;
    const segX2 = v.getUint16(sub + 6);
    const ends = sub + 14;
    const starts = ends + segX2 + 2;
    const deltas = starts + segX2;
    const ranges = deltas + segX2;
    for (let s = 0; s < segX2; s += 2) {
      const end = v.getUint16(ends + s);
      const start = v.getUint16(starts + s);
      const delta = v.getUint16(deltas + s);
      const range = v.getUint16(ranges + s);
      for (let c = start; c <= end && c !== 0xffff; c++) {
        const glyph = range === 0
          ? (c + delta) & 0xffff
          : v.getUint16(ranges + s + range + (c - start) * 2);
        if (glyph !== 0) out.add(c);
      }
    }
  }
  return out;
}

describe("OG 서브셋 폰트", () => {
  it("OG 카드에 그리는 글자가 전부 들어 있다", () => {
    const font = readFileSync(join(process.cwd(), "src/app/og-display-kr.subset.ttf"));
    const have = cmapCodepoints(font);
    const text = statement.map((l) => l.text).join("") + profile.name + profile.role;
    const missing = [...new Set(text)].filter((ch) => ch !== " " && !have.has(ch.codePointAt(0) ?? 0));
    expect(missing.join(""), "서브셋 재생성 필요 — docs/history.md '서브셋 재생성' 명령").toBe("");
  });
});
