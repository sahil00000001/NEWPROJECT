import { Drawer, Theme } from "@mui/material";
import { makeStyles, styled } from "@mui/styles";
import { palette } from "../../theme/palette";

const colors = palette();

export const useSitesStyles = makeStyles((theme: Theme) => ({
  siteContainer: {
    backgroundColor:
      theme.palette.mode === "dark"
        ? theme.palette.grey[900]
        : theme.palette.grey[100],
    // height: "100vh",
    minWidth: "100%",
    paddingTop: "15px",

    "& .title": {
      fontFamily: "system-ui, Avenir, Helvetica, Arial, sans-serif",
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
    paddingTop: 20,
    borderRadius: 15,
    backgroundColor:
      theme.palette.mode === "dark"
        ? theme.palette.grey[800]
        : theme.palette.grey[200],
  },

  siteFormContainer: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    backgroundColor:
      theme.palette.mode === "dark"
        ? theme.palette.grey[900]
        : theme.palette.common.white,
  },

  formHeader: {
    backgroundColor:
      theme.palette.mode === "dark"
        ? theme.palette.grey[800]
        : colors.grey[1000],
    padding: "23px 20px 20px 20px",
    borderBottom: `1px solid ${colors.grey[300]}`,
  },

  formContent: {
    padding: "30px 20px 100px 20px",
    overflowY: "auto",
    flex: 1,
  },

  formFooter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: "16px",
    backgroundColor:
      theme.palette.mode === "dark"
        ? theme.palette.grey[800]
        : colors.grey[100],
    display: "flex",
    justifyContent: "flex-end",
  },
}));

export const CustomDrawer = styled(Drawer)(() => ({
  width: "50%",
  flexShrink: 0,
  zIndex: 1300,
  "& .MuiDrawer-paper": {
    padding: "0px 0px 0px 0px",
    width: "45%",
    borderRadius: "8px",
    backgroundColor: colors.grey[100],
  },
}));
