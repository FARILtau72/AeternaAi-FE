"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutDashboard, BarChart3, Recycle, Sun, Moon } from "lucide-react";

const navItems = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/dashboard", label: "Rencana & Simulasi", icon: LayoutDashboard },
  { href: "/analysis", label: "Autopilot", icon: BarChart3 },
];

type ThemeMode = "dark" | "light";

const THEME_EVENT = "aeterna-theme-change";

function subscribeTheme(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(THEME_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(THEME_EVENT, onStoreChange);
  };
}

function getThemeSnapshot(): ThemeMode {
  try {
    const saved = window.localStorage.getItem("aeterna-theme");
    return saved === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function getServerThemeSnapshot(): ThemeMode {
  return "dark";
}

export default function Sidebar() {
  const pathname = usePathname();
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem("aeterna-theme", next);
    } catch {
      // ignore storage errors in private mode
    }
    document.documentElement.setAttribute("data-theme", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <aside className="w-full md:w-[236px] md:min-w-[236px] h-auto md:h-screen sticky top-0 flex flex-col justify-between bg-[var(--bg-sidebar)] border-b md:border-b-0 md:border-r border-[var(--border-primary)] py-3 md:py-6 z-50">
      <div>
        <div className="px-4 md:px-5 mb-3 md:mb-7 flex items-center justify-between gap-2">
          <Link href="/" prefetch={false} className="flex items-center gap-2.5 no-underline">
            <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--accent-green-dim)] border border-[var(--border-primary)] flex items-center justify-center text-[var(--accent-green)] shrink-0">
              <Recycle size={19} />
            </div>
            <div>
              <div className="text-[15px] font-bold text-[var(--text-heading)] tracking-[-0.01em] leading-tight">
                Aeterna AI
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                44 Kec. DKI Jakarta
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Aktifkan mode terang proyektor" : "Aktifkan mode gelap"}
            title={theme === "dark" ? "Ganti ke Mode Terang" : "Ganti ke Mode Gelap"}
            className="md:hidden min-h-[40px] min-w-[40px] px-2.5 rounded-[var(--radius-md)] border border-[var(--border-light)] bg-[var(--bg-card)] text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold cursor-pointer"
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            <span>{theme === "dark" ? "Terang" : "Gelap"}</span>
          </button>
        </div>

        <nav
          aria-label="Navigasi utama"
          className="grid grid-cols-3 md:flex md:flex-col gap-1.5 px-2.5 md:px-3"
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                className={`min-h-[44px] flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-3 py-2 px-2 md:px-3.5 rounded-[var(--radius-md)] text-[11px] md:text-[13.5px] transition-colors no-underline text-center md:text-left ${
                  isActive
                    ? "font-semibold text-[var(--accent-green)] bg-[var(--accent-green-dim)] border-b-[3px] md:border-b-0 md:border-l-[3px] border-[var(--accent-green)]"
                    : "font-medium text-[var(--text-secondary)] bg-transparent border-b-[3px] md:border-b-0 md:border-l-[3px] border-transparent hover:text-[var(--text-heading)] hover:bg-[var(--bg-input)]"
                }`}
              >
                <Icon size={17} className="shrink-0" />
                <span className="truncate max-w-full">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Utilitas Sidebar (Desktop) */}
      <div className="hidden md:flex flex-col gap-3 px-4 pt-4 border-t border-[var(--border-primary)]">
        <div
          style={{
            background: "var(--bg-input)",
            border: "1px solid var(--border-primary)",
            borderRadius: "var(--radius-md)",
            padding: "10px 12px",
          }}
        >
          <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>
            Cakupan Prototipe
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--text-heading)" }}>
            DKI Jakarta · 44 Kec.
          </div>
          <div style={{ fontSize: 11.5, color: "var(--text-secondary)", marginTop: 2 }}>
            PoC Simulasi (data publik DLH)
          </div>
          <Link
            href="/transparency"
            prefetch={false}
            style={{
              display: "inline-block",
              marginTop: 6,
              fontSize: 11.5,
              fontWeight: 600,
              color: "var(--accent-green)",
              textDecoration: "none",
            }}
          >
            Transparansi &amp; Asumsi →
          </Link>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="btn w-full justify-between"
          style={{ padding: "8px 12px", fontSize: 12.5 }}
          aria-label={theme === "dark" ? "Aktifkan mode terang untuk proyektor" : "Aktifkan mode gelap"}
        >
          <span className="inline-flex items-center gap-2">
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            {theme === "dark" ? "Mode Terang" : "Mode Gelap"}
          </span>
          <span style={{ fontSize: 10.5, color: "var(--text-muted)", fontWeight: 600 }}>
            {theme === "dark" ? "Proyektor" : "Kontrol"}
          </span>
        </button>
      </div>
    </aside>
  );
}
