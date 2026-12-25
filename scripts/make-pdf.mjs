// public/portfolio.pdf를 만든다. 빌드된 사이트의 /print를 로컬 Chrome으로 인쇄한다
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const chrome =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 3199;
const url = `http://127.0.0.1:${port}/print`;
const output = join(import.meta.dirname, "../public/portfolio.pdf");

const profile = mkdtempSync(join(tmpdir(), "portfolio-pdf-"));
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", port, "-H", "127.0.0.1"],
  { stdio: ["ignore", "ignore", "inherit"] },
);

try {
  let ready = false;
  for (let i = 0; i < 50 && !ready; i++) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    ready = await fetch(url).then(
      (res) => res.ok,
      () => false,
    );
  }
  // 확인하지 않으면 오류 화면이 그대로 PDF가 된다
  if (!ready || server.exitCode !== null) throw new Error(`${url}을 열지 못했습니다`);

  execFileSync(
    chrome,
    [
      "--headless",
      `--user-data-dir=${profile}`,
      // 시스템이 어두운 화면이어도 밝은 지면으로 만든다(1 = light)
      "--blink-settings=preferredColorScheme=1",
      "--virtual-time-budget=10000",
      "--no-pdf-header-footer",
      `--print-to-pdf=${output}`,
      url,
    ],
    { stdio: "ignore", timeout: 60_000 },
  );
  console.log(`${output} (${Math.round(statSync(output).size / 1024)}KB)`);
} finally {
  server.kill();
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
