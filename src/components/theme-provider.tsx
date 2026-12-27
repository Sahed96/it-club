"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

// Dark / light mode. Persisted by next-themes in localStorage (key
// "itclub-theme"). Default is light.
export default function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
      storageKey="itclub-theme"
    >
      {children}
    </NextThemesProvider>
  );
}
