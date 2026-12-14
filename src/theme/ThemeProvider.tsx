import React, { createContext, useContext } from "react";
import { GOLDEN_ECLIPSE, GoldenEclipseTheme } from "./goldenEclipse";

const ThemeContext = createContext<GoldenEclipseTheme>(GOLDEN_ECLIPSE);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeContext.Provider value={GOLDEN_ECLIPSE}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): GoldenEclipseTheme {
  return useContext(ThemeContext);
}
