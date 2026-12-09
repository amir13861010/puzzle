"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ToolsNavLink() {
  const pathname = usePathname();
  const active = pathname === "/admin/tools" || pathname.startsWith("/admin/tools/");
  return (
    <Link className={`nav__link${active ? " active" : ""}`} href="/admin/tools">
      ابزارها
    </Link>
  );
}
