import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * 순수 로직 전용 — DOM·GSAP 연출은 테스트하지 않는다(§9 눈 검증이 맡는다).
 * `@/` 별칭만 tsconfig와 맞춰 준다.
 */
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: { include: ["src/**/*.test.ts"] },
});
