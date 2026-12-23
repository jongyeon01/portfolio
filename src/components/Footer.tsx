import { profile } from "@/data/profile";

export default function Footer() {
  return (
    <footer className="border-t border-line text-caption text-text-muted">
      <div className="wrap flex min-h-20 items-center justify-between gap-4">
        <p>
          BANKAN · {profile.name} · {profile.role}
        </p>
        <a
          href="#"
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
          맨 위로
        </a>
      </div>
    </footer>
  );
}
