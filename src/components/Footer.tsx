import { profile } from "@/data/profile";

export default function Footer() {
  return (
    <footer className="border-t border-line text-caption text-text-muted">
      <div className="wrap flex min-h-20 items-center">
        <p>
          BANKAN · {profile.name} · {profile.role}
        </p>
      </div>
    </footer>
  );
}
