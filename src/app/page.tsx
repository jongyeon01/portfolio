import Hero from "@/components/Hero";
import ThemeToggle from "@/components/ThemeToggle";

export default function Home() {
  return (
    <>
      {/* 5단계에서 로고와 메뉴가 있는 Header로 교체한다 */}
      <header className="wrap flex justify-end border-b border-line py-4">
        <ThemeToggle />
      </header>
      <main>
        <Hero />
      </main>
    </>
  );
}
