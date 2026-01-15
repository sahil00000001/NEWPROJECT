import { Theme } from "@mui/material";
import { makeStyles } from "@mui/styles";

export const useSiteComponentStyles = makeStyles((theme: Theme) => ({
  container: {
    backgroundColor:
      theme.palette.mode === "dark"
        ? theme.palette.grey[900]
        : theme.palette.grey[100],
    // height: "100vh",
    minWidth: "100%",
    paddingTop: "15px",

    "& .title": {
      fontWeight: "500",
      fontSize: "24px",
      color:
        theme.palette.mode === "dark" ? theme.palette.common.white : "#000000",
      transition: "color 0.2s ease-in-out",
    },

    "& .site-container": {
      backgroundColor:
        theme.palette.mode === "dark"
          ? theme.palette.grey[900]
          : theme.palette.common.white,
      padding: "24px",
      borderRadius: "8px",
    },

    "& .inner-container": {
      backgroundColor:
        theme.palette.mode === "dark"
          ? theme.palette.grey[900]
          : theme.palette.common.white,
    },
  },

  tableContainer: {
    paddingTop: 15,
    borderRadius: 15,
    backgroundColor:
      theme.palette.mode === "dark"
        ? theme.palette.grey[800]
        : theme.palette.grey[200],
  },
}));
