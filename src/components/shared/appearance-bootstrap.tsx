"use client";

import { useEffect } from "react";
import { APPEARANCE_STORAGE_KEYS } from "@/constants/appearance";

export function AppearanceBootstrap() {
  useEffect(() => {
    const savedColor = window.localStorage.getItem(
      APPEARANCE_STORAGE_KEYS.primaryColor,
    );

    if (!savedColor) {
      return;
    }

    document.documentElement.style.setProperty("--primary-color", savedColor);
    document.documentElement.style.setProperty("--primary", savedColor);
  }, []);

  return null;
}
