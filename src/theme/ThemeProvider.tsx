// src/theme/ThemeProvider.tsx
import {
  createTheme,
  ThemeProvider as MuiThemeProvider,
} from "@mui/material/styles";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { darkThemes, lightThemes, ThemeVariant } from "./ThemeConfig";

interface ThemeContextType {
  mode: "light" | "dark" | "default" | "GS";
  toggleColorMode: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: "default",
  toggleColorMode: () => {},
});

export const useThemeContext = () => useContext(ThemeContext);

const THEME_MODE_KEY = "theme-mode";
const THEME_VARIANT_KEY = "theme-variant";

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const appName = import.meta.env.VITE_APP_NAME?.toLowerCase();
  const isClientPortal = appName === "clientportal";

  const IsGlobal = appName === "global";

  const [mode, setMode] = useState<"light" | "dark" | "default" | "GS">(() => {
    if (isClientPortal) {
      // For client portal, use light mode
      return "light";
    }
    if (IsGlobal) {
      return "GS";
    }
    // For other env, use default theme
    return "default";
  });

  const [themeVariant, _setThemeVariant] = useState<ThemeVariant>(() => {
    const savedVariant = localStorage.getItem(THEME_VARIANT_KEY);
    return (savedVariant as ThemeVariant) || "default";
  });

  useEffect(() => {
    document.body.setAttribute("data-theme", mode);
    localStorage.setItem(THEME_MODE_KEY, mode);
  }, [mode]);

  useEffect(() => {
    localStorage.setItem(THEME_VARIANT_KEY, themeVariant);
  }, [themeVariant]);

  const themeContext = useMemo(
    () => ({
      mode,
      toggleColorMode: () => {
        if (!isClientPortal) return;

        setMode((prevMode) => {
          return prevMode === "light" ? "dark" : "light";
        });
      },
    }),
    [mode, isClientPortal]
  );

  const theme = useMemo(() => {
    const themeConfig =
      mode === "default"
        ? lightThemes[themeVariant] // Use light theme for default mode
        : mode === "GS"
        ? lightThemes[themeVariant]
        : mode === "light"
        ? lightThemes[themeVariant]
        : darkThemes[themeVariant];
    return createTheme(themeConfig);
  }, [mode, themeVariant]);

  return (
    <ThemeContext.Provider value={themeContext}>
      <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>
    </ThemeContext.Provider>
  );
}
