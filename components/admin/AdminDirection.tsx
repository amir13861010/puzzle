"use client";

import { useEffect, type ReactNode } from "react";

export default function AdminDirection({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    const previousDir = root.dir;
    const previousLang = root.lang;
    root.dir = "rtl";
    root.lang = "fa";
    return () => {
      root.dir = previousDir;
      root.lang = previousLang;
    };
  }, []);

  return children;
}
