"use client";

import { useEffect } from "react";

function context() {
  const width = window.innerWidth;
  const device = width < 768 ? "mobile" : width < 1100 ? "tablet" : "desktop";
  const connection = navigator as Navigator & { connection?: { effectiveType?: string } };
  const network = connection.connection?.effectiveType || "unknown";
  return { device, network };
}

function send(metric: string, value: number) {
  const body = JSON.stringify({ metric, value, path: window.location.pathname, ...context() });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/metrics", new Blob([body], { type: "application/json" }));
    return;
  }
  void fetch("/api/metrics", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true });
}

export default function MetricsBeacon() {
  useEffect(() => {
    let lcp = 0;
    let cls = 0;
    let inp = 0;
    let sent = false;

    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (navigation) {
      send("ttfb", navigation.responseStart);
    }
    const paint = performance.getEntriesByName("first-contentful-paint")[0];
    if (paint) send("fcp", paint.startTime);

    let lcpObserver: PerformanceObserver | undefined;
    let clsObserver: PerformanceObserver | undefined;
    let inpObserver: PerformanceObserver | undefined;
    try {
      lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) lcp = last.startTime;
      });
      lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });
    } catch {
      lcpObserver = undefined;
    }
    try {
      clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as PerformanceEntry[]) {
          const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
          if (!shift.hadRecentInput && shift.value) cls += shift.value;
        }
      });
      clsObserver.observe({ type: "layout-shift", buffered: true });
    } catch {
      clsObserver = undefined;
    }
    try {
      inpObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > inp) inp = entry.duration;
        }
      });
      inpObserver.observe({ type: "event", buffered: true, durationThreshold: 40 } as PerformanceObserverInit);
    } catch {
      inpObserver = undefined;
    }

    const flush = () => {
      if (sent) return;
      sent = true;
      if (lcp > 0) send("lcp", lcp);
      send("cls", Math.round(cls * 1000) / 1000);
      if (inp > 0) send("inp", inp);
      lcpObserver?.disconnect();
      clsObserver?.disconnect();
      inpObserver?.disconnect();
    };

    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
    };
  }, []);

  return null;
}
