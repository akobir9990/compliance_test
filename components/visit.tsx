"use client";
import { useEffect } from "react";

let sent = false;

export function Visit() {
  useEffect(() => {
    if (sent) return;
    sent = true;
    fetch("/api/visit", { method: "POST" }).catch(() => {});
  }, []);
  return null;
}
