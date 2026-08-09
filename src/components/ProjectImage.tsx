import Image from "next/image";
import type { Project } from "@/data/projects";

/**
 * 대표 이미지 프레임 — 메인 목록과 상세 히어로가 **같은 마크업**을 쓴다(§6.2).
 * Flip 클론이 상세 히어로 자리에 안착한 뒤 걷히므로, 두 곳의 크롭이 다르면
 * 그 순간 이미지가 튄다. 같은 src만으로는 부족하고 프레임까지 같아야 한다.
 *
 * **패럴랙스는 걸지 않는다(2026-08-09).** 목록에만 `data-speed`를 주면 목록은
 * 스크롤만큼 흐르고 상세는(스무더가 없어) 0이라 **같은 컴포넌트인데 크롭이
 * 다르다** — Flip 클론을 걷는 프레임에 프레임은 가만히 있는데 사진만 9~10px
 * 위로 톡 튄다(사용자 제보, 화면 녹화 프레임 단위 실측). 위 약속을 지키려면
 * 두 곳의 오프셋이 늘 같아야 하고, 그 유일한 값은 0이다.
 * 오버스캔(위 −18% / 높이 136%)은 그대로 남긴다 — 이제 순수한 크롭이고
 * 목록·상세가 같은 값을 쓴다. 지우면 두 페이지의 크롭이 함께 바뀐다.
 */
export default function ProjectImage({
  project,
  priority = false,
  className = "",
}: {
  project: Project;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      data-frame=""
      className={`relative aspect-video w-full overflow-hidden ${className}`}
    >
      {/* 크롭은 이미지가 아니라 이 박스가 갖는다 — 이미지에 CSS로 높이만 주면
          next/image가 종횡비 붕괴로 경고한다. fill이라 width/height가 필요 없다 */}
      <div className="absolute inset-x-0 top-[-18%] h-[136%]">
        <Image
          src={project.thumbnail}
          alt={project.title}
          fill
          sizes="100vw"
          unoptimized
          priority={priority}
          className="object-cover"
        />
      </div>
    </div>
  );
}
