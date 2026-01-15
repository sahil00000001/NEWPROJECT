// GeneratorRunLogStyles.ts
import { Drawer, Theme } from "@mui/material";
import { makeStyles, styled } from "@mui/styles";
import { palette } from "../../../theme/palette";

const colors = palette();

export const useGeneratorRunLogStyles = makeStyles((_theme: Theme) => ({
  formrootBox: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  formContainer: {
    padding: "30px 20px 100px 20px",
    overflowY: "auto",
    flex: 1,
  },
  containerRoot: {
    backgroundColor: colors.grey[100],
    height: "100vh",
  },
  innerContainer: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  title: {
    fontFamily: "system-ui, Avenir, Helvetica, Arial, sans-serif",
    fontWeight: 600,
    fontSize: 24,
    color: colors.primary.main,
  },
  tableContainer: {
    paddingTop: 20,
    borderRadius: 15,
    backgroundColor: colors.grey[200],
  },
}));

export const CustomDrawer = styled(Drawer)(() => ({
  width: "50%",
  flexShrink: 0,
  zIndex: 1300,
  "& .MuiDrawer-paper": {
    padding: "0px 0px 0px 0px",
    width: "45%",
    top: "64px",
    borderRadius: "8px",
    "@media (max-width: 600px)": {
      borderRadius: "0px",
    },
    height: "calc(100vh - 64px - 28px)",
    maxHeight: "calc(100vh - 64px - 28px)",
    backgroundColor: colors.grey[100],
  },
}));