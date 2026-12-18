"use client";

import { useEffect } from "react";
import { applyTheme, type Theme } from "@/lib/theme";

/** Makes sure the saved theme is shown (drops any visitor preview), e.g. inside the admin area. */
export function ApplyTheme({ theme }: { theme: Theme }) {
  useEffect(() => applyTheme(theme), [theme]);
  return null;
}
