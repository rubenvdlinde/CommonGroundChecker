"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ResponsiveNav from "@/components/ResponsiveNav";
import { NAV_LINKS } from "@/lib/navigation";

/** True when the path is the link's page or one of its sub-pages. */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function SiteNav() {
  const pathname = usePathname() ?? "";

  return (
    <ResponsiveNav>
      {NAV_LINKS.map(({ href, label }) => {
        const active = isActivePath(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`tap-target inline-flex min-w-[44px] items-center justify-center px-2 sm:py-2 text-white ${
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
