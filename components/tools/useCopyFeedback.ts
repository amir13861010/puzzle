"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

/**
 * Provides clipboard copy state with a 2.5-second confirmation indicator and GA4 tracking.
 */
export function useCopyFeedback(eventLocation: string) {
  const [copied, setCopied] = useState(false);

  async function copy(text: string) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    trackEvent("tool_copy", { location: eventLocation });
    window.setTimeout(() => setCopied(false), 2500);
  }

  return { copied, copy };
}
