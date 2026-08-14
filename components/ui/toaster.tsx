"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

/** Notifications applicatives. Monté une seule fois dans le layout racine. */
export function Toaster() {
  const { theme } = useTheme();
  return (
    <Sonner
      theme={(theme as "light" | "dark" | "system") ?? "system"}
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: "rounded-lg border border-border bg-popover text-popover-foreground shadow-lift",
        },
      }}
    />
  );
}

export { toast } from "sonner";
