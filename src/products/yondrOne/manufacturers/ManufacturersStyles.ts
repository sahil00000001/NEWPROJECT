// AssetGroupsStyles.ts
import { Drawer, Theme } from "@mui/material";
import { makeStyles, styled } from "@mui/styles";
import { palette } from "../../../theme/palette";

const colors = palette();

export const useManufacturerStyles = makeStyles((theme: Theme) => ({
  siteContainer: {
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
  scrollableList: {
    overflowY: "auto",
    maxHeight: "200px",
    fontSize: "14px !important",
    top: "-15px",
    position: "relative",
    color: colors.grey[800],
  },
  dialogTitle: {
    backgroundColor: colors.grey[400],
    fontSize: "16px !important",
    padding: "10px 22px !important",
    color: colors.common.white,
  },
  seeMoreText: {
    fontFamily: "Helvetica, Arial, sans-serif",
    fontSize: "12px",
    textTransform: "capitalize",
    color: colors.warning.dark,
    cursor: "pointer",
  },
  searchField: {
    "& .MuiInputBase-root": {
      borderRadius: "10px",
      height: "40px",
      borderColor: colors.grey[400],
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: colors.grey[400],
    },
    "& .Mui-focused ": {
      borderColor: colors.grey[400],
    },
  },
  boxContainer: {
    padding: theme.spacing(2),
    position: "relative",
    backgroundColor: colors.grey[100],
  },
  closeButton: {
    right: 8,
    top: 3,
    color: colors.grey[500],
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
