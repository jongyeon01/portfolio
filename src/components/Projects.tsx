"use client";

import { useRef, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowRight } from "react-icons/fi";
import { gsap, useGSAP, MQ, DUR, EASE, STAGGER } from "@/lib/gsap";
import { isReturning, landOnList, rememberRow, wipeToDetail } from "@/lib/flip-route";
import AccentLink, { wireUnderlines } from "@/components/AccentLink";
import ProjectImage from "@/components/ProjectImage";
import { Badge } from "@/components/ui/badge";
import { linkIcons } from "@/components/ProjectDetail";
import { projects } from "@/data/projects";

/**
 * Projects (§6.2) — Editorial Case Study 행 목록(2026-11-04). 수평 핀
 * 트랙은 채택하지 않는다 — 세로로 흐르면 모바일 스크롤 충돌(K4)·핀 중첩(K8)·
 * 트랙 x 미갱신(K15)이 소멸하고 프로젝트 수와 무관하게 행만 늘어난다.
 *
 * 행 클릭은 accent 판이 사진을 덮은 뒤 상세로 간다(wipeToDetail, 2026-10-30).
 * 두 방향 전환 모두 lib/flip-route.ts가 갖는다.
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const router = useRouter();

  // 행 클릭 — 복귀용 행 위치를 기록하고, 판으로 덮은 뒤 이동한다
  function openDetail(event: MouseEvent<HTMLAnchorElement>) {
    const link = event.currentTarget;
    // 덮개 링크는 프레임을 품지 않는다 — 행에서 찾는다
    const frame = link.closest("[data-row]")?.querySelector<HTMLElement>("[data-frame]");
    if (!frame) return;
    rememberRow(frame);
    // 중클릭·modifier는 새 탭 — 브라우저에 그대로 넘긴다
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const href = link.getAttribute("href");
    const slug = link.closest<HTMLElement>("[data-row]")?.dataset.row;
    if (!href || !slug) return;
    if (wipeToDetail(frame, slug, () => router.push(href))) event.preventDefault();
  }

  useGSAP(
    () => {
      // 상세에서 돌아온 클론을 이 목록의 제 행에 착지시킨다(§6.2 역방향).
      // 분기 밖에 둔다 — 도착 처리는 MQ와 무관하고, reduced에서는 애초에
      // 클론이 만들어지지 않아 이 호출이 조용히 지나간다
      // **복귀 여부는 여기서 동기로 굳힌다(P34).** landOnList가 착지를 마치며
      // pendingSlug를 지우므로, 나중에 읽으면 이미 false다
      const returning = isReturning();
      if (root.current) landOnList(root.current);

      const mm = gsap.matchMedia();

      mm.add(MQ, (ctx) => {
        const el = root.current;
        // reduced — 마크업이 이미 최종 상태다(K10). 스크럽도 핀도 걸지 않는다
        if (!el || ctx.conditions?.reduced) return;

        const rows = gsap.utils.toArray<HTMLElement>("[data-row]", el);

        // 진행 게이지 레일은 그리드 전환(2026-11-01)과 함께 제거했다 — 2열에서는
        // 두 카드의 top이 같아 "중앙을 지난 마지막 행" 카운터가 01 → 02로 한 번에 뛴다

        // 사진 호버 밝기는 제거했다(2026-11-01, 사용자 요청) — 제목 색 hover만 남는다

        // **accent 와이프 — 행 진입 연출(2026-08-10, 사용자 선택 "A안").**
        // 사진 자리를 채운 accent 판이 좌 → 우로 빠져나가며 사진을 두고 가고,
        // 기간·제목은 각자의 마스크 안에서 왼쪽에서 밀려들어온다.
        // 세 번 걷어냈던 예전 진입들과 갈리는 지점은 셋이다:
        // ① **프레임 박스를 한 픽셀도 안 건드린다** — 움직이는 건 프레임 안쪽
        //    판과 clip-path뿐이라 복귀 Flip 목적지가 흔들리지 않는다(P34).
        // ② **검은 면적이 0이다** — 빈 자리를 accent가 메운다. 예전 커튼
        //    리빌(②안)은 그 자리를 검정으로 남겨 여기서 죽었다.
        // ③ **clip-path는 기하를 안 건드린다** — 패럴랙스는 오프셋이 스크롤
        //    내내 살아 있어 상세와 영영 어긋났지만(ProjectImage), 이건 열리고
        //    나면 상세와 완전히 같은 상태다.
        // 텍스트 마스크는 줄 단위라 글자를 쪼개지 않는다 — SplitText·
        // fonts.ready는 따라오지 않는다. **focusin도 필요 없다**: 숨기는 수단이
        // opacity가 아니라 부모의 overflow라 자손이 포커스 가능한 채로 남는다.
        // 예전 부채 중 복귀의 progress(1)만 남고 아래 returning 가드가 맡는다.
        // 트리거를 행이 아니라 **프레임**으로 잡고 `top 85%`에서 연다.
        // **이 값은 세틀 줌의 `top 70%`를 그대로 쓰면 안 된다 — 성질이 정반대다.**
        // 줌은 "안 보이는 동안 소모되면 손해"라 늦출수록 이득이었지만, 와이프는
        // 판이 화면에 있는 내내 오렌지로 남으므로 **늦출수록 오렌지가 오래 선다**
        // (70%에서 실측: 사진이 39% 보일 때까지 판이 그대로 = 270px짜리 오렌지
        // 덩어리가 먼저 자리를 잡는다). 85%면 프레임이 135px 올라온 시점에
        // 시작해, 사진이 계속 올라오는 동안 판이 걷혀 두 움직임이 겹친다.
        // 더 당기면(`top bottom`) 판이 화면 밖에서 다 빠져 연출이 안 보인다.
        // §핵심 원칙의 "진입 연출은 top bottom"은 **안 걸려서 화면이 텅 비는
        // 것**을 막는 규칙이라 여기엔 적용되지 않는다: 안 걸리면 판이 치워진
        // 기본 상태로 사진이 그냥 보인다
        rows.forEach((row) => {
          const frame = row.querySelector<HTMLElement>("[data-frame]");
          const photo = frame?.querySelector<HTMLElement>("[data-photo]");
          const wipe = frame?.querySelector<HTMLElement>("[data-wipe]");
          const lines = gsap.utils.toArray<HTMLElement>("[data-line]", row);
          const slug = row.dataset.row;
          if (!frame || !photo || !wipe || !lines.length || !slug) return;

          // 판을 켜는 건 여기다. 마크업은 opacity 0으로 오고(JS가 죽거나
          // reduced면 그대로 남아 사진이 그냥 보인다 — K10), 이 분기에
          // 닿아야만 덮인 상태가 된다. **transform으로 기본값을 주면 안 된다**:
          // GSAP이 기존 transform을 baseline으로 보존해 자기 값과 더해버린다
          // (ProjectImage의 실측 기록). opacity는 그 축과 겹치지 않는다
          gsap.set(wipe, { opacity: 1 });

          // from이 아니라 fromTo — refresh가 트윈을 재렌더하면 그때의 중간값이
          // 종착점으로 굳어 판이 화면 밖까지 못 간다(§핵심 원칙)
          const tl = gsap.timeline({
            scrollTrigger: { trigger: frame, start: "top 85%" },
          });

          // x: 0을 명시한다 — Strict Mode 이중 실행에서 revert가 남긴
          // inline -105%를 GSAP이 x 기준선(-1354px)으로 읽어 제목이 마스크
          // 밖에 굳었다(복귀 시 실측). 명시하면 남은 값을 덮어쓴다
          tl.fromTo(
            lines,
            { xPercent: -105, x: 0 },
            {
              xPercent: 0,
              x: 0,
              duration: DUR.hero * 0.75,
              ease: EASE.settle,
              stagger: STAGGER.line,
            },
            0,
          );

          // 판과 클립은 같은 이징·같은 시작이되 **클립이 3% 짧다.** 둘이
          // 정확히 같은 속도면 두 모서리가 겹쳐 반올림 한 번에 어두운 실틈이
          // 드러난다 — 사진이 늘 판보다 조금 앞서 열려야 그 틈이 판 뒤에 숨는다.
          // **판의 도착점은 101%가 아니라 100%다.** 101%면 같은 진행률에서
          // 판이 사진보다 프레임 폭의 1%만큼 더 나가, duration을 줄여 만든
          // 앞섬을 그대로 까먹는다(실측 진행 중 최대 9px 틈). 100%면 왼쪽
          // 모서리가 프레임 오른쪽 끝에 정확히 닿아 그때 사진은 이미 다 열려 있다
          tl.fromTo(
            wipe,
            { xPercent: 0 },
            { xPercent: 100, duration: DUR.hero, ease: EASE.settle },
            0.12,
          );
          tl.fromTo(
            photo,
            { clipPath: "inset(0% 100% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: DUR.hero * 0.97,
              ease: EASE.settle,
            },
            0.12,
          );
          // 다 빠진 판은 끈다 — 프레임 폭이 소수점(fr 열)이면 경계 픽셀에
          // 판이 반쯤 걸쳐 오른쪽 끝에 주황 실선 1px이 남았다(실측 1024: 프레임
          // 500.27px). 다시 덮을 때는 wipeToDetail이 opacity 1로 켠다
          tl.set(wipe, { opacity: 0 });

          // 복귀 착지 중에는 목적지가 멈춰 있어야 한다(P34). 프레임 박스는
          // 안 움직여도 판이 덮은 채면 클론을 걷는 순간 오렌지가 사라진다
          if (returning) tl.progress(1);
        });

        // 이 섹션의 다른 연출 축: flip-route의 두 방향 전환

        // Live·GitHub 밑줄 hover(AccentLink 규격)
        const listeners = new AbortController();
        wireUnderlines(el, listeners.signal);
        return () => listeners.abort();

      });

      return () => mm.revert();
    },
    { scope: root },
  );

  // max-w-content: 거터만으로는 초광폭에서 이미지가 무한정 커진다(실측 2560에서
  // 2362×1329 — 1440 높이 뷰포트보다 크다). 상세도 같은 값을 써야 Flip이 맞는다.
  // pb가 pt보다 15% 큰 건 광학 보정 — 수치상 대칭은 눈에 아래가 좁아 보인다
  return (
    <section
      id="work"
      ref={root}
      className="relative mx-auto max-w-content px-gutter pt-section pb-section-end"
    >
      {/* SELECTED PROJECT는 n=1에서 거짓이 된다 — PROJECT만 쓴다(§13.6).
          meta·muted면 12px 회색이라 섹션 이름표가 눈에 안 걸린다(사용자 제보) —
          display 티어로 키우고 accent로 칠한다. text-* 유틸은 자간·굵기까지 한
          묶음이라(§13.3) 티어의 -0.025em·700은 mono 대문자에서 뭉쳐 되돌린다 */}
      {/* -ml은 잉크 정렬이다(P33). 레이아웃 박스는 Hero·이미지와 똑같이 72px에
          서지만 대문자 P는 글자 셀 안쪽 0.077em(Schibsted Grotesk, 2026-11-30 재실측)에서
          잉크가 시작해 **혼자 들여쓴 것처럼 보인다**(사용자 제보). canvas
          actualBoundingBoxLeft 실측값이며 첫 글자가 바뀌면 다시 잰다 */}
      {/* --text-scale 0.80 — 헤드라인 상한을 12rem으로 내린 뒤 라벨만 그대로라
          둘의 비율이 2.14 → 1.71로 좁혀졌다(2560에서 헤드라인 192 대 라벨 112).
          0.80이면 89.6px으로 그 비율이 정확히 복원된다. CONTACT 라벨과 **같은
          값이어야 한다**(§13.3 같은 규격). -ml은 em이라 저절로 따라 줄어든다 */}
      {/* 섹션 이름표는 h2다(2026-08-10, SEO) — p였을 때 문서 아웃라인이
          h1에서 프로젝트 제목으로 곧장 건너뛰어 섹션 경계가 안 잡혔다.
          제목 계층만 바꾸고 스타일은 그대로다(preflight가 h2 기본 크기·굵기를
          이미 리셋해 둬서 여기 클래스가 그대로 이긴다) */}
      <h2 className="-ml-[0.077em] font-mono text-display-section font-medium uppercase tracking-normal text-accent [--text-scale:0.80]">
        PROJECT
      </h2>

      {/* **Editorial Case Study(2026-11-04, 사용자 와이어프레임)** — 행마다
          lg 이상: 위 사진 11fr | 제목·설명·기간·역할 → 핵심 기술·링크(9fr),
          구분선 아래 문제·해결·결과 전폭 3열. 사진은 오른쪽 두 덩어리(머리·
          기술/링크)를 가로지른다. lg 미만은 DOM 순서 = 제목·설명·메타 → 사진 →
          문제·해결·결과 → 기술·링크(구성안 모바일 순서). 제목이 사진보다 위라는
          2026-08-09 판단도 그대로 산다.
          lg 이상은 사진이 상세 히어로보다 작아 복귀가 축소 비행이고, 미만은
          같은 크기라 거리 0이다(flip-route의 sameSize 판정).
          data-row에는 slug를 싣는다 — 복귀 클론이 이 값으로 착지 행을 찾는다 */}
      {/* 라벨 → 첫 행은 mt-8(32px, 사용자 지정). mt-32(128px)이던 시절엔 행 사이 간격과
          같아 라벨이 목록과 떨어진 별개 덩어리로 읽혔다(2026-10-29 사용자 제보) */}
      <ul className="mt-8 flex flex-col gap-y-24">
        {projects.map((project) => (
          // relative — 덮개 링크의 기준. press 피드백은 덮개가 눌릴 때만(외부 링크 제외).
          // lg는 gap-y-0 — 머리 두 덩어리 사이·문제/해결/결과 위 간격을 각자 마진으로 준다.
          // 행 사이 구분선 = li 자신의 border-t(첫 행 제외, 위 gap-24 · 아래 pt-24 대칭)
          <li
            key={project.slug}
            data-row={project.slug}
            className="group relative grid grid-cols-1 gap-y-10 border-t border-border pt-24 first:border-t-0 first:pt-10 has-[[data-row-link]:active]:opacity-70 lg:grid-cols-[11fr_9fr] lg:grid-rows-[auto_1fr_auto] lg:gap-x-16 lg:gap-y-0"
          >
            {/* 덮개 링크 — 행 어디를 눌러도 상세로 간다(§13.6). 행 전체를 <Link>로
                감싸면 안에 Live·GitHub <a>를 둘 수 없다(중첩 링크 금지).
                ::after(stretched link)로 만들지 않는다 — 진입 트윈이 h3에
                transform을 남겨 포함 블록이 h3로 줄어든다. 첫 자식이라 Tab에서
                외부 링크보다 먼저 잡히고, z-1로 뒤에 오는 프레임(relative)·
                트윈된 줄 위에 선다(외부 링크 줄만 z-10) */}
            <Link
              href={`/projects/${project.slug}`}
              onClick={openDetail}
              data-row-link
              aria-label={`${project.title} 상세 보기`}
              className="absolute inset-0 z-1 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent"
            />

            {/* ① 머리 — 제목 → 제품 설명 → 기간 · 역할.
                모든 [data-line]은 overflow-hidden 래퍼 안에서 왼쪽에서 밀려든다.
                간격은 래퍼가 갖는다(안쪽에 두면 transform에 딸려 다닌다).
                opacity가 아니라 overflow로 숨겨 포커스가 살아 있다 */}
            <div className="lg:col-start-2 lg:row-start-1">
              <div className="overflow-hidden">
                {/* 섹션 라벨이 h2라 항목 제목은 h3다. 마스크가 overflow:hidden이라
                    hover transform 대신 색만 바꾼다 */}
                <h3
                  data-line
                  data-title
                  className="font-display text-display-item uppercase transition-colors duration-200 group-hover:text-accent"
                >
                  {project.title}
                </h3>
              </div>
              <div className="mt-5 overflow-hidden">
                <p data-line className="max-w-[52ch] text-pretty break-keep text-lead text-text">
                  {project.overview}
                </p>
              </div>
              <div className="mt-5 overflow-hidden">
                <p data-line className="font-mono text-meta text-text-muted">
                  {`${project.period.start} – ${project.period.end ?? "현재"} · ${project.role}`}
                </p>
              </div>
            </div>

            {/* ② 사진 — 오른쪽 머리·기술/링크 두 행을 가로지른다(11fr ≈ 55%).
                self-start로 16:9를 지킨다(stretch면 텍스트 열 높이에 끌린다) */}
            <ProjectImage
              project={project}
              wipe
              className="lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start"
            />

            {/* ③ 문제·해결·결과 — 사진 아래 전폭 3열(md부터) */}
            <dl className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:col-span-2 lg:row-start-3 lg:mt-16">
              {(
                [
                  ["문제", project.summary.problem],
                  ["해결", project.summary.solution],
                  ["결과", project.summary.result],
                ] as const
              ).map(([term, value]) => (
                <div key={term} className="overflow-hidden">
                  <div data-line>
                    <dt className="font-sans text-meta tracking-normal text-text-muted">{term}</dt>
                    <dd className="mt-3 max-w-[52ch] text-pretty break-keep text-body text-text">
                      {value}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>

            {/* ④ 핵심 기술 · 링크 — lg 이상은 머리 아래(사진 옆 2행), 미만은 맨 끝 */}
            <div className="lg:col-start-2 lg:row-start-2 lg:pt-8">
              {/* 핵심 기술 — stack 앞 4개(데이터 순서가 곧 우선순위).
                  배지가 inline-block이라 li에 flex(디센더 틈 방지) */}
              <div className="overflow-hidden">
                <ul data-line className="flex flex-wrap gap-2">
                  {project.stack.slice(0, 4).map((tag) => (
                    <li key={tag} className="flex">
                      <Badge>{tag}</Badge>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 링크 — 상세 보기는 덮개 링크가 맡아 시각 표식만.
                  z-10은 **이 래퍼**에 건다 — 안쪽 data-line은 진입 트윈의
                  transform이 쌓임 맥락을 만들어 그 안의 z-10은 덮개를 못 넘는다
                  (실측: Live 위 elementFromPoint가 덮개 링크). 래퍼 빈 자리는
                  pointer-events-none으로 덮개에 통과시키고 외부 링크만 받는다 */}
              <div className="pointer-events-none relative z-10 mt-6 overflow-hidden">
                <div data-line className="flex flex-wrap items-center gap-x-8 gap-y-4 pb-1">
                  <span
                    aria-hidden
                    className="inline-flex items-center gap-2 font-sans text-meta tracking-normal text-text transition-colors duration-200 group-hover:text-accent"
                  >
                    상세 보기 <FiArrowRight />
                  </span>
                  {project.links.map((link) => {
                    const Icon = linkIcons[link.label];
                    return (
                      <span key={link.label} className="pointer-events-auto">
                        <AccentLink href={link.href} external>
                          <Icon aria-hidden />
                          {link.label}
                        </AccentLink>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
