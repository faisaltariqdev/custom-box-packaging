"use client";
import { useEffect } from "react";

const KEY = "ycb-from";
/** Remembers where this visit began (Google, Bing, ChatGPT and so on), so each quote request shows which channel produced it. */
export function OriginWatch() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY)) return;
      const tag = new URLSearchParams(location.search).get("utm_source");
      const host = document.referrer && new URL(document.referrer).host;
      sessionStorage.setItem(KEY, JSON.stringify({ source: tag || (host && host !== location.host ? host : "Direct visit"), landing: location.pathname }));
    } catch { /* storage can be blocked; the form still works */ }
  }, []);
  return null;
}
export function origin(): { source?: string; landing?: string } {
  try { return JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
