"use client";

import { useEffect } from "react";

/** Adds a class to <body> while mounted, so portalled dialogs and menus pick up the admin theme. */
export function BodyClass({ className }: { className: string }) {
  useEffect(() => {
    document.body.classList.add(className);
    return () => document.body.classList.remove(className);
  }, [className]);
  return null;
}
