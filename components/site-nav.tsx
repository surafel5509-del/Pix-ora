"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  Home,
  Compass,
  Images,
  Clapperboard,
  FolderHeart,
  LayoutGrid,
  LogOut,
  Search,
  Settings,
  User as UserIcon,
  X,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { Logo } from "./logo";
import { useAuth } from "./app-providers";
import { cn, TRENDING_KEYWORDS } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/images", label: "Images", icon: Images },
  { href: "/videos", label: "Videos", icon: Clapperboard },
  { href: "/categories", label: "Categories", icon: LayoutGrid },
  { href: "/collections", label: "Collections", icon: FolderHeart },
];

export function SiteNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, signOut } = useAuth();
  const [q, setQ] = useState("");
  const [openSearch, setOpenSearch] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setOpenSearch(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) {
      setUnread(0);
      return;
    }
    const supabase = createClient();
    const load = () =>
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("read", false)
        .then(({ count }) => setUnread(count ?? 0));
    load();
    const t = setInterval(load, 45_000);
    return () => clearInterval(t);
  }, [user]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = q.trim();
    if (!query) return;
    router.push(`/search?q=${encodeURIComponent(query)}&type=all`);
    setOpenSearch(false);
  };

  const isAdmin = profile?.role === "admin";

  return (
    <>
      {/* ---------- Desktop / tablet header ---------- */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-line">
        <div className="mx-auto max-w-[1680px] px-4 lg:px-6 h-16 flex items-center gap-4">
          <Link href="/" aria-label="Pixora home" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden xl:flex items-center gap-1 ml-2">
            {LINKS.map((l) => {
              const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "px-3 py-2 rounded-full text-[14px] font-medium transition-colors",
                    active ? "bg-brand-soft text-ink" : "text-muted hover:text-ink hover:bg-surface"
                  )}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          {/* search */}
          <form onSubmit={submit} className="flex-1 max-w-xl mx-auto hidden md:block relative">
            <label htmlFor="nav-search" className="sr-only">Search images and videos</label>
            <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
            <input
              id="nav-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search images and videos…"
              className="w-full h-11 pl-11 pr-4 rounded-full bg-surface border border-line text-[14px] placeholder:text-muted focus:bg-white focus:border-brand-hover outline-none transition-all"
            />
            <datalist id="trending-terms">
              {TRENDING_KEYWORDS.map((k) => (
                <option key={k} value={k} />
              ))}
            </datalist>
          </form>

          <div className="flex items-center gap-1.5 shrink-0 ml-auto md:ml-0">
            <button
              onClick={() => setOpenSearch((v) => !v)}
              aria-label="Search"
              className="md:hidden w-10 h-10 grid place-items-center rounded-full hover:bg-surface text-ink"
            >
              <Search size={19} />
            </button>

            {user ? (
              <>
                <Link
                  href="/notifications"
                  aria-label="Notifications"
                  className="relative w-10 h-10 grid place-items-center rounded-full hover:bg-surface text-ink"
                >
                  <Bell size={19} />
                  {unread > 0 && (
                    <span className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 rounded-full bg-brand text-[10px] font-bold grid place-items-center text-ink border border-white">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </Link>

                <div className="relative" ref={menuRef}>
                  <button
                    onClick={() => setMenuOpen((v) => !v)}
                    className="flex items-center gap-1.5 h-10 pl-1 pr-2 rounded-full hover:bg-surface"
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                  >
                    <span className="w-8 h-8 rounded-full bg-brand-soft border border-line grid place-items-center text-[12px] font-bold overflow-hidden">
                      {profile?.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        (profile?.full_name || profile?.username || user.email || "?").charAt(0).toUpperCase()
                      )}
                    </span>
                    <span className="hidden lg:block text-[14px] font-medium max-w-24 truncate">
                      {profile?.full_name || profile?.username}
                    </span>
                    <ChevronDown size={14} className="text-muted" />
                  </button>

                  {menuOpen && (
                    <div role="menu" className="absolute right-0 top-12 w-60 bg-white rounded-2xl border border-line shadow-lift overflow-hidden py-1.5">
                      <div className="px-4 py-2.5 border-b border-line">
                        <p className="text-sm font-semibold truncate">{profile?.full_name || "Your account"}</p>
                        <p className="text-xs text-muted truncate">@{profile?.username}</p>
                      </div>
                      <MenuLink href="/dashboard" icon={LayoutDashboard} label="Dashboard" />
                      <MenuLink href="/collections" icon={FolderHeart} label="Saved & Collections" />
                      <MenuLink href="/downloads" icon={Images} label="Download history" />
                      <MenuLink href="/settings" icon={Settings} label="Settings" />
                      {isAdmin && <MenuLink href="/admin" icon={ShieldCheck} label="Admin" />}
                      <div className="my-1 border-t border-line" />
                      <button
                        onClick={signOut}
                        role="menuitem"
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left hover:bg-surface text-red-600"
                      >
                        <LogOut size={16} /> Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="hidden sm:inline-flex h-10 items-center px-4 rounded-full text-sm font-semibold hover:bg-surface transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-10 items-center px-4.5 px-5 rounded-full text-sm font-semibold bg-ink text-white hover:bg-black transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* mobile search slide-down */}
        {openSearch && (
          <form onSubmit={submit} className="md:hidden px-4 pb-3 relative">
            <Search size={17} className="absolute left-7 top-1/2 -translate-y-1/2 text-muted" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search images and videos…"
              className="w-full h-11 pl-11 pr-10 rounded-full bg-surface border border-line text-sm outline-none focus:border-brand-hover"
            />
            <button
              type="button"
              onClick={() => setOpenSearch(false)}
              aria-label="Close search"
              className="absolute right-6 top-1/2 -translate-y-1/2 text-muted"
            >
              <X size={17} />
            </button>
          </form>
        )}

        {/* mobile section links */}
        <div className="xl:hidden flex gap-1 px-4 pb-2 overflow-x-auto thin-scroll">
          {LINKS.slice(1).map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "px-3 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap",
                  active ? "bg-brand-soft" : "text-muted bg-surface"
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
      </header>

      {/* ---------- Mobile bottom nav ---------- */}
      <nav
        aria-label="Mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur border-t border-line pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-14">
          <BottomLink href="/" label="Home" icon={Home} active={pathname === "/"} />
          <BottomLink href="/explore" label="Explore" icon={Compass} active={pathname.startsWith("/explore")} />
          <BottomLink href="/collections?tab=saved" label="Saved" icon={FolderHeart} active={pathname.startsWith("/collections")} />
          <BottomLink
            href={user ? `/profile/${profile?.username ?? ""}` : "/login"}
            label="Profile"
            icon={UserIcon}
            active={pathname.startsWith("/profile")}
          />
        </div>
      </nav>
    </>
  );
}

function MenuLink({ href, icon: Icon, label }: { href: string; icon: React.ElementType; label: string }) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-surface"
    >
      <Icon size={16} className="text-muted" /> {label}
    </Link>
  );
}

function BottomLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium",
        active ? "text-ink" : "text-muted"
      )}
    >
      <span className={cn("relative", active && "after:absolute after:-top-1.5 after:left-1/2 after:-translate-x-1/2 after:w-5 after:h-0.5 after:bg-brand after:rounded-full")}>
        <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
      </span>
      {label}
    </Link>
  );
}
