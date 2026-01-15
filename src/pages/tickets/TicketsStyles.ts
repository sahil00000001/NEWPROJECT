// AssetGroupsStyles.ts
import { Drawer, Theme } from "@mui/material";
import { makeStyles, styled } from "@mui/styles";
import { palette } from "../../theme/palette";

const colors = palette();

export const useAllTicketsStyles = makeStyles((theme: Theme) => ({
  formrootBox: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  filterForm: {
    border: "1px solid #ddd",
    marginTop: "20px",
    backgroundColor: "#f5f5f5",
  },
  formheaderBox: {
    backgroundColor: colors.grey[1000],
    padding: "23px 20px 20px 20px",
    borderBottom: "1px solid " + colors.grey[300],
  },
  formContainer: {
    padding: "30px 20px 100px 20px",
    overflowY: "auto",
    flex: 1,
  },
  fileUpload: {
    "@media(max-width:768px)": {
      fontSize: "12px",
    },
  },
  inputGroup: {
    display: "flex",
    gap: theme.spacing(2),
    marginTop: 10,
  },
  typographylabel: {
    fontWeight: "bold",
  },
  formbox: {
    padding: "8px 0px 10px 0px",
  },
  inputGroupsiteid: {
    display: "flex",
    gap: theme.spacing(2),
    marginTop: 0,
    zIndex: "1",
  },
  workflowPermissions: {
    padding: "20px 10px 20px 10px",
    backgroundColor: colors.grey[100],
    borderRadius: "10px",
    marginBottom: "100px",
    marginTop: 10,
  },
  workflowlabel: {
    color: colors.common.black,
    fontWeight: "500",
    fontSize: "14px",
    marginBottom: "15px",
  },
  footerBox: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: theme.spacing(2),
    backgroundColor: colors.grey[100],
    display: "flex",
    justifyContent: "flex-end",
    zIndex: 9999999,
  },
  usercontainer: {
    backgroundColor: theme.palette.grey[100],
    height: "100%",
    minWidth: "100%",
    paddingTop: "2px",
  },
  workflowbutton: {
    height: "54px",
    textTransform: "capitalize",
    borderRadius: "10px",
    justifyContent: "space-between",
    background: theme.palette.grey[100],
    color: theme.palette.grey[500],
    border: `1px solid ${theme.palette.grey[300]}`,
    fontWeight: 400,
    "&:hover": {
      backgroundColor: theme.palette.grey[100],
      borderColor: theme.palette.grey[300],
    },
    "&.Mui-focused .MuiButton-root": {
      borderColor: theme.palette.grey[100],
      background: theme.palette.grey[300],
    },
  },
  workflowpaper: {
    padding: "15px",
    borderStyle: "none",
    background: theme.palette.common.white,
  },
  selectwokflowtext: {
    fontWeight: "bold",
    fontSize: "14px",
  },
  selectsitetext: {
    fontWeight: "bold",
    fontSize: "14px",
  },
  addButton: {
    marginTop: "10px",
    color: theme.palette.common.white,
    borderRadius: "10px",
    backgroundColor: colors.orange.main,
    "&:hover": {
      backgroundColor: colors.orange.main,
    },
    textTransform: "capitalize",
  },
  workflowradiobtn: {
    "&, &.Mui-checked": {
      color: colors.common.black,
      borderRadius: "5px",
    },
  },

  workflowtablecontainer: {
    "& .MuiPaper-root": {
      boxShadow: "unset",
    },
  },
  workflowbox: {
    color: colors.error.main,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  deleteicon: {
    color: colors.grey[500],
    cursor: "pointer",
  },
  errorMessage: {
    color: theme.palette.error.main,
  },

  workflowgrid: {
    paddingLeft: "10px",
    paddingBottom: "20px",
  },

  selectAllWorkflowbutton: {
    color: colors.orange.main,
  },

  workflowbtnbox: {
    textAlign: "end",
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
    paddingTop: 15,
    borderRadius: 15,
    backgroundColor: colors.grey[200],
    boxShadow:
      "0px 2px 1px -1px rgba(0, 0, 0, 0.2), 0px 1px 1px 0px rgba(0, 0, 0, 0.14), 0px 1px 3px 0px rgba(0, 0, 0, 0.12)",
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
    color: colors.common.black,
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
  filterLabels: {
    textTransform: "uppercase",
    fontWeight: "500 !important",
    fontSize: "14px !important",
    color: " var(--dark-gray)",
    marginBottom: " 6px",
    letterSpacing: " 0.5px",
    fontFamily:
      "'Segoe UI', Roboto, -apple-system, BlinkMacSystemFont, sans-serif !important",
  },
  filterSectionTitle: {
    fontWeight: "500 !important",
    fontFamily:
      "'Segoe UI', Roboto, -apple-system, BlinkMacSystemFont, sans-serif !important",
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
