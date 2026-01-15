// AssetGroupsStyles.ts
import { Drawer, Theme } from "@mui/material";
import { makeStyles, styled } from "@mui/styles";
import { palette } from "../../../theme/palette";

const colors = palette();

export const useManageDashboardStyles = makeStyles((_theme: Theme) => ({
  layout: {
    "& .react-resizable-handle": {
      display: "block",
      bottom: "6px !important",
      zIndex: 1,
    },
  },
  autoComplete: {
    "& input": { cursor: "pointer" },
    "& label": {
      display: "none",
    },
    "& fieldset": {
      border: 0,
    },
  },

  addButton: {
    size: "small",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "4px",
    border: `1px solid ${colors.error.main}`,
    padding: "4px 8px",
    textTransform: "none",
    backgroundColor: colors.error.main,
    color: colors.common.white,
    marginLeft: "auto",
    marginTop: "10px",
    borderWidth: "2px",
    "&:hover": {
      boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
      backgroundColor: colors.error.main,
      color: colors.common.white,
      border: `1px solid ${colors.error.main}`,
      transition: "box-shadow 0.3s ease",
      borderWidth: "2px",
    },
  },

  removeButton: {
    size: "small",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "4px",
    border: `1px solid ${colors.error.main}`,
    padding: "4px 8px",
    textTransform: "none",
    backgroundColor: colors.error.main,
    color: colors.common.white,
    marginLeft: "auto",
    marginTop: "10px",
    borderWidth: "2px",
    "&:hover": {
      boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
      border: `1px solid ${colors.error.main}`,
      transition: "box-shadow 0.3s ease",
      borderWidth: "2px",
      backgroundColor: colors.error.main,
      color: colors.common.white,
    },
  },
}));

export const useDashboardStyles = makeStyles((theme: Theme) => ({
  siteContainer: {
    backgroundColor: colors.grey[100],
    height: "100vh",
    padding: theme.spacing(2),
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
    size: "small",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "8px",
    border: `1px solid ${colors.error.main}`,
    padding: "5px 10px",
    textTransform: "none",
    fontWeight: "500",
    backgroundColor: colors.common.white,
    color: colors.error.main,

    "&:hover": {
      boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
      border: `1px solid ${colors.error.main}`,
    },
  },

  manageButton: {
    size: "small",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "8px",
    border: `1px solid ${colors.error.main}`,
    padding: "5px 10px",
    textTransform: "none",
    fontWeight: "500",
    marginLeft: "15px",
    marginRight: "20px",
    backgroundColor: colors.error.main,
    color: colors.common.white,

    "&:hover": {
      boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
      backgroundColor: colors.error.main,
      border: `1px solid ${colors.error.main}`,
      transition: "box-shadow 0.3s ease",
    },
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
