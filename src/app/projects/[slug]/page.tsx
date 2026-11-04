import { notFound } from "next/navigation";
import ProjectDetail from "@/components/ProjectDetail";
import { projects } from "@/data/projects";
import { SITE } from "@/lib/site";

// CMS가 없으므로 전 슬러그를 프리렌더해 정적 배포를 유지한다(§4)
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};

  return {
    // SITE.name을 참조한다 — "| Portfolio"로 하드코딩돼 있어 **상세 페이지에만
    // 이름이 빠져 있었다**(루트는 "김종연's Portfolio"). 검색 결과에 뜨는 건
    // 페이지별 title이라 상세만 익명이 되면 그 페이지가 누구 것인지 안 보인다
    title: `${project.title} | ${SITE.name}`,
    description: project.overview,
    // 루트가 canonical "/"를 선언하므로 상세도 자기 경로를 줘야 한다 —
    // 안 주면 상속되어 전 상세가 "/"를 정규 URL로 가리키고, 크롤러가
    // 상세 페이지들을 홈의 중복으로 보고 색인에서 뺀다
    alternates: { canonical: `/projects/${slug}` },
    // siteName·locale을 다시 적는 이유: Next의 중첩 metadata는 openGraph를
    // 필드 단위로 병합하지 않고 **통째로 교체**한다. 여기서 openGraph를
    // 선언하는 순간 루트의 두 값이 함께 사라진다(빌드 HTML 실측으로 확인).
    // 값 재타이핑을 피하려고 lib/site.ts가 단일 출처를 갖는다
    openGraph: {
      type: "article",
      siteName: SITE.name,
      locale: SITE.locale,
      title: project.title,
      description: project.overview,
      url: `/projects/${slug}`,
      images: [project.thumbnail],
    },
    // twitter도 같은 이유로 다시 준다 — 안 적으면 상세가 루트 문구로 공유된다
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.overview,
      images: [project.thumbnail],
    },
  };
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  // key — 상세 → 상세(다음 프로젝트) 이동에서 컴포넌트를 갈아끼워 useGSAP을 새로 돌린다
  return <ProjectDetail key={project.slug} project={project} />;
}
