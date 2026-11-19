"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ResponsiveNav from "@/components/ResponsiveNav";

const NAV_ITEMS = [
  { href: "/", label: "Checker" },
  { href: "/history", label: "History" },
  { href: "/docs", label: "Rating guide" },
  { href: "/admin", label: "Admin" },
  { href: "/about", label: "About" },
];

/** True when the path is the link's page or one of its sub-pages. */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function SiteNav() {
  const pathname = usePathname() ?? "";

  return (
    <ResponsiveNav>
      {NAV_ITEMS.map(({ href, label }) => {
        const active = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`tap-target inline-flex items-center px-2 sm:py-2 text-white ${
              active ? "font-semibold underline underline-offset-4" : "hover:text-cg-lightblue transition-colors"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </ResponsiveNav>
  );
}
