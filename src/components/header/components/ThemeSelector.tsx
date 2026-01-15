import { Box, 
 } from "@mui/material";


export default function ThemeSelector() {
  const appName = import.meta.env.VITE_APP_NAME?.toLowerCase();

  if (appName !== "clientportal") {
    return null;
  }

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
    </Box>
  );
}
