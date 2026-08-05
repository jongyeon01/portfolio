import Image from "next/image";
import type { Project } from "@/data/projects";

/**
 * 대표 이미지 프레임 — 메인 목록과 상세 히어로가 **같은 마크업**을 쓴다(§6.2).
 * Flip 클론이 상세 히어로 자리에 안착한 뒤 걷히므로, 두 곳의 크롭이 다르면
 * 그 순간 이미지가 튄다. 같은 src만으로는 부족하고 프레임까지 같아야 한다.
 *
 * 이미지를 프레임보다 24% 크게 잡는 이유: ScrollSmoother가 data-speed로
 * 이미지를 세로로 흘리므로(§6.2 패럴랙스) 여유가 없으면 프레임 위아래에
 * 빈 띠가 생긴다. speed 0.9의 최대 이동량이 프레임 높이의 약 11%다.
 */
export default function ProjectImage({
  project,
  priority = false,
  speed,
  className = "",
}: {
  project: Project;
  priority?: boolean;
  /** ScrollSmoother 패럴랙스 배속. 상세(스무더 없음)에는 넘기지 않는다 */
  speed?: string;
  className?: string;
}) {
  return (
    <div
      data-frame=""
      className={`relative aspect-video w-full overflow-hidden ${className}`}
    >
      {/* 오버스캔은 이미지가 아니라 이 박스가 갖는다 — 이미지에 CSS로 높이만
          주면 next/image가 종횡비 붕괴로 경고하고, 패럴랙스도 박스째 흐르는
          편이 자연스럽다. fill이라 width/height 속성이 필요 없다 */}
      <div data-speed={speed} className="absolute inset-x-0 top-[-18%] h-[136%]">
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
