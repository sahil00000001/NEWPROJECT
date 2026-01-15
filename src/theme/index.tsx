// import { ThemeProvider as MUIThemeProvider } from "@mui/material/styles";
import { createTheme } from "@mui/material/styles";
import { palette } from "./palette";
import CustomThemeProvider from "./ThemeProvider";

// const appName = import.meta.env.VITE_APP_NAME?.toLowerCase();

const createAppTheme = (mode: "light" | "dark") => {
  const { primary, secondary, info, error, grey } = palette();

  return createTheme({
    palette: {
      mode,
      primary: {
        main: mode === "light" ? info.main : primary.main,
        light: mode === "light" ? info.light : primary.light,
        dark: mode === "light" ? info.dark : primary.dark,
      },
      secondary: {
        main: mode === "light" ? error.main : secondary.main,
        light: mode === "light" ? error.light : secondary.light,
        dark: mode === "light" ? error.dark : secondary.dark,
      },
      background: {
        default: mode === "light" ? grey[100] : grey[900],
        paper: mode === "dark" ? grey[900] : "#ffffff",
      },
    },
    typography: {
      fontFamily: '"Avenir","Roboto", "Helvetica", "Arial", sans-serif',
      ...(mode === "light" && {
        h1: {
          fontSize: "2.5rem",
          fontWeight: 500,
        },
        h2: {
          fontSize: "2rem",
          fontWeight: 500,
        },
      }),
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: mode === "light" ? 8 : 4,
          },
        },
      },
    },
  });
};

const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return <CustomThemeProvider>{children}</CustomThemeProvider>;
};

export default ThemeProvider;
export { createAppTheme };
