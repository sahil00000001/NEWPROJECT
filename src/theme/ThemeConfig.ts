import { PaletteOptions } from "@mui/material";

export type ThemeVariant = "default" | "blue" | "green" | "purple";

interface ThemeConfig {
  palette: PaletteOptions;
  typography?: {
    fontFamily?: string;
    fontSize?: number;
  };
  shape?: {
    borderRadius?: number;
  };
}

// Light theme variants
export const lightThemes: Record<ThemeVariant, ThemeConfig> = {
  default: {
    palette: {
      mode: "light",
      primary: {
        main: "#1976d2",
        light: "#42a5f5",
        dark: "#1565c0",
      },
      secondary: {
        main: "#dc004e",
        light: "#ff4081",
        dark: "#c51162",
      },
      background: {
        default: "#ffffff",
        paper: "#f5f5f5",
      },
    },
    typography: {
      fontFamily: '"Avenir","Roboto", "Helvetica", "Arial", sans-serif',
    },
    shape: {
      borderRadius: 4,
    },
  },
  blue: {
    palette: {
      mode: "light",
      primary: {
        main: "#2196f3",
        light: "#64b5f6",
        dark: "#1976d2",
      },
      secondary: {
        main: "#00bcd4",
        light: "#4dd0e1",
        dark: "#0097a7",
      },
      background: {
        default: "#f8f9fa",
        paper: "#ffffff",
      },
    },
  },
  green: {
    palette: {
      mode: "light",
      primary: {
        main: "#4caf50",
        light: "#81c784",
        dark: "#388e3c",
      },
      secondary: {
        main: "#8bc34a",
        light: "#aed581",
        dark: "#689f38",
      },
      background: {
        default: "#f1f8e9",
        paper: "#ffffff",
      },
    },
  },
  purple: {
    palette: {
      mode: "light",
      primary: {
        main: "#9c27b0",
        light: "#ba68c8",
        dark: "#7b1fa2",
      },
      secondary: {
        main: "#673ab7",
        light: "#9575cd",
        dark: "#512da8",
      },
      background: {
        default: "#f3e5f5",
        paper: "#ffffff",
      },
    },
  },
};

// Dark theme variants
export const darkThemes: Record<ThemeVariant, ThemeConfig> = {
  default: {
    palette: {
      mode: "dark",
      primary: {
        main: "#90caf9",
        light: "#e3f2fd",
        dark: "#42a5f5",
      },
      secondary: {
        main: "#f48fb1",
        light: "#f8bbd0",
        dark: "#f06292",
      },
      background: {
        default: "#303030",
        paper: "#424242",
      },
    },
  },
  blue: {
    palette: {
      mode: "dark",
      primary: {
        main: "#64b5f6",
        light: "#90caf9",
        dark: "#42a5f5",
      },
      secondary: {
        main: "#4dd0e1",
        light: "#80deea",
        dark: "#26c6da",
      },
      background: {
        default: "#1a237e",
        paper: "#283593",
      },
    },
  },
  green: {
    palette: {
      mode: "dark",
      primary: {
        main: "#81c784",
        light: "#a5d6a7",
        dark: "#66bb6a",
      },
      secondary: {
        main: "#aed581",
        light: "#c5e1a5",
        dark: "#9ccc65",
      },
      background: {
        default: "#1b5e20",
        paper: "#2e7d32",
      },
    },
  },
  purple: {
    palette: {
      mode: "dark",
      primary: {
        main: "#ba68c8",
        light: "#ce93d8",
        dark: "#ab47bc",
      },
      secondary: {
        main: "#9575cd",
        light: "#b39ddb",
        dark: "#7e57c2",
      },
      background: {
        default: "#4a148c",
        paper: "#6a1b9a",
      },
    },
  },
};
