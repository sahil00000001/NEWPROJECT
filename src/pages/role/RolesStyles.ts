// AssetGroupsStyles.ts
import { Drawer, Theme } from "@mui/material";
import { makeStyles, styled } from "@mui/styles";
import { palette } from "../../theme/palette";

const colors = palette();

export const useRolesStyles = makeStyles((theme: Theme) => ({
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
    fontWeight: 600,
    fontSize: 24,
    color: colors.primary.main,
  },
  tableContainer: {
    paddingTop: 20,
    borderRadius: 15,
    backgroundColor: colors.grey[200],
  },
  dialogTitle: {
    backgroundColor: colors.grey[400],
    fontSize: "16px !important",
    padding: "10px 22px !important",
    color: colors.grey[800],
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

  roleicon: {
    fontSize: "18px",
  },

  rolessiteContainer: {
    backgroundColor: "#f5f5f5",
    height: "100%",
    minWidth: "100%",
    paddingTop: "15px",
  },
  roleformcontainer: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },

  roleforminnercontainer: {
    backgroundColor: colors.grey[1000],
    padding: "23px 20px 20px 20px",
    borderBottom: "1px solid " + colors.grey[300],
  },

  formContainer: {
    padding: "30px 20px 12px 20px",
    overflowY: "scroll",
    flex: 1,
    marginBottom: "100px",
  },

  roleinputGroup: {
    display: "flex",
    gap: 2,
    marginTop: 0,
    "& .MuiFormLabel-root": {
      "& .MuiFormLabel-asterisk": {
        color: colors.error.main,
      },
    },
    "& .MuiInputLabel-root": {
      "& .MuiInputLabel-asterisk": {
        color: colors.error.main,
      },
    },
  },

  roleformactionButtons: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: "16px",
    backgroundColor: colors.grey[100],
    display: "flex",
    justifyContent: "flex-end",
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
  closeIcon: {
    right: 8,
    top: 3,
    color: colors.grey[800],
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
