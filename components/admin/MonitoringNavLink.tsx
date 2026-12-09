"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function MonitoringNavLink() {
  const pathname = usePathname();
  const active = pathname === "/admin/monitoring";
  return (
    <Link className={`nav__link${active ? " active" : ""}`} href="/admin/monitoring">
      مانیتورینگ
    </Link>
  );
}
