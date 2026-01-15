// AssetGroupsStyles.ts
import { Drawer, Theme } from "@mui/material";
import { makeStyles, styled } from "@mui/styles";
import { palette } from "../../../theme/palette";

const colors = palette();

export const useAssetGroupsStyles = makeStyles((theme: Theme) => ({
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
    maxHeight: "100px",
    fontSize: "14px !important",
    position: "relative",
    color: colors.grey[800],
    marginTop: "-35px !important",
    "& .MuiListItem-root": {
      padding: "4px 0",
    },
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
    width: "75px",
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
  closeIcon: {
    right: 8,
    top: 3,
    color: colors.grey[800],
  },
  filterForm: {
    border: "1px solid #ddd",
    marginTop: "20px",
    backgroundColor: "#f5f5f5",
    height: "95%",
  },
  filterLabels: {
    textTransform: "uppercase",
    fontWeight: "500 !important",
    fontSize: "14px !important",
  }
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
