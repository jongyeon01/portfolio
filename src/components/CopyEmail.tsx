"use client";

import { useState } from "react";
import { profile } from "@/data/profile";
import { Copy } from "./icons";

const labels = {
  idle: "이메일 주소 복사",
  copied: "복사했습니다",
  failed: "복사하지 못했습니다",
};

/** 주소를 화면에 노출하지 않는다. 유일한 이메일 경로라 실패도 반드시 알린다 */
export default function CopyEmail({ className }: { className: string }) {
  const [status, setStatus] = useState<keyof typeof labels>("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      onBlur={() => setStatus("idle")}
      className={`cursor-pointer text-left ${className}`}
    >
      <span aria-live="polite">{labels[status]}</span>
      <Copy className="size-5 shrink-0 text-accent" />
    </button>
  );
}
