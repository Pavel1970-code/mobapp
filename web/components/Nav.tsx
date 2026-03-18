'use client';

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";

const links = [
  { href: "/", label: "Home" },
  { href: "/receive", label: "Receive" },
  { href: "/send", label: "Send" },
  { href: "/history", label: "History" },
  { href: "/partners", label: "Partners" },
  { href: "/settings", label: "Settings" }
];

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  return (
    <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
      <div className="font-semibold tracking-tight">Kindeks</div>
      <div className="flex items-center gap-2 text-xs">
        {user ? (
          <>
            <span className="text-slate-500 truncate max-w-[90px]">
              {user.email}
            </span>
            <button className="btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link href="/login" className="btn-secondary">
            Login
          </Link>
        )}
      </div>
      <nav className="mt-3 flex flex-wrap gap-1 text-xs w-full">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`px-2 py-1 rounded-md border ${
                active
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-slate-50 text-slate-700"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

