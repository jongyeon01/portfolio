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
 * 오버스캔 박스(위 −23% / 높이 136%)는 2026-11-07에 걷어냈다 — 썸네일을
 * 16:9 원본으로 바꾸자 위아래 36%가 잘렸다. 박스는 프레임과 같고 목록·상세가
 * 같은 값을 쓴다. 썸네일은 16:9로 만든다.
 */
export default function ProjectImage({
  project,
  priority = false,
  wipe = false,
  className = "",
}: {
  project: Project;
  priority?: boolean;
  /** accent 와이프 판을 함께 렌더한다 — 목록 진입·상세 진입 전환(§6.2). */
  wipe?: boolean;
  className?: string;
}) {
  return (
    <div data-frame="" className={`relative aspect-video w-full overflow-hidden ${className}`}>
      {/* 크롭은 이미지가 아니라 이 박스가 갖는다 — 이미지에 CSS로 높이만 주면
          next/image가 종횡비 붕괴로 경고한다. fill이라 width/height가 필요 없다.
          목록 진입에서 이 박스의 clip-path가 왼쪽에서 열린다(Projects.tsx) —
          기하는 그대로라 위 크롭 계약은 건드리지 않는다 */}
      {/* 썸네일이 16:9 원본이라 프레임에 딱 맞춘다(2026-11-07 오버스캔 제거) */}
      <div data-photo="" className="absolute inset-0">
        <Image
          src={project.thumbnail}
          alt={project.title}
          fill
          sizes="100vw"
          unoptimized
          // **`priority`를 그대로 넘기면 안 된다 — Next 16에서 deprecated이고
          // 경고 없이 무시된다**(Hero 프로필 사진에서 실측으로 발견: 붙여도
          // `loading="lazy"`가 그대로였다). 상세 히어로가 이 prop을 켜는데
          // 실제로는 조용히 lazy로 로드되고 있었다. prop 이름은 그대로 둔다 —
          // 호출부가 말하는 "이건 먼저 받아야 한다"는 의도는 여전히 맞고
          // 변환만 여기서 한다
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="object-cover"
        />
      </div>

      {/* accent 판 — 진입 전 사진 자리를 채우고 좌 → 우로 빠져나간다.
          **검은 화면 조건은 이 판이 지킨다**: 요소가 밖에서 들어오면 도착 전
          그 자리가 비는데 이 사이트에서 빈 자리는 곧 검정이고 대표 사진은
          화면 절반이다(예전 커튼 리빌이 죽은 지점). 빈 자리를 accent로 메운다.
          **기본 클래스가 '치워진' 상태다** — JS가 죽거나 reduced 분기라 트윈이
          안 만들어지면 판이 화면 밖에 남아 사진이 그냥 보인다(K10).
          진입 전 '덮은' 상태는 fromTo의 시작값이 박아 넣는다.
          **안전 기본값을 transform 계열로 주면 안 된다(2026-08-10, 실측 2회).**
          GSAP은 요소의 기존 transform을 baseline으로 **보존한 뒤** 자기 값을
          얹는다 — 실측 인라인 스타일이
          `transform: translate(101%, 0%) translate(1302.9px, 0px)`였다.
          `%` 단위는 px로 흡수되지 않아 앞에 그대로 남으므로, Tailwind의
          `translate-x-[101%]`(translate 속성)든 `[transform:...]`(transform
          속성)든 **둘 다 GSAP 값과 더해진다**: `xPercent:0`인데 판이 1303px
          밖에 서 있었고, 그 결과 진입 전 사진 자리가 통째로 검정이었다 —
          피하려던 바로 그 상태다. 그래서 기본값은 `opacity`로 준다(GSAP이
          다루는 축과 겹치지 않는다). 진입 분기에서 `gsap.set`이 1로 켠다.
          상세도 판을 갖는다(2026-10-30) — 목록에서 덮고 들어온 경우만 켜서
          걷고(ProjectDetail), 아니면 opacity 0 기본값 그대로 남는다 */}
      {wipe && <span data-wipe="" aria-hidden className="absolute inset-0 bg-accent opacity-0" />}
    </div>
  );
}
