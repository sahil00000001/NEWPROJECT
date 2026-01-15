import { makeStyles } from "@mui/styles";
import { palette } from "../../../theme/palette";
const colors = palette();

export const useGlossaryStyles = makeStyles(() => ({
  glossaryContainer: {
    backgroundColor: "#f5f5f5",
     height: "calc(100vh - 60px)",
    minWidth: "100%",
    paddingTop: "2px !important",
    paddingBottom: "80px",
  },
  innerContainer: {
    display: "flex",
    justifyContent: "space-between !important",
    alignItems: "center",
  },

  tabsIndicator: {
    backgroundColor: "black !important",
    border: "none",
  },
  selectedTab: {
    fontWeight: "bold",
    "&.Mui-selected": {
      color: "black !important",
    },
    "&:hover": {
      color: "black !important",
    },
  },
  normalTab: {
    textTransform: "capitalize",
    fontWeight: "normal",
  },

  glossaryBread: {
    paddingLeft: "-1px",
    paddingBottom: "-1px",
  },

  tabContainer: {
    marginBottom: "80px",
  },
  customDrawer: {
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: 0,
      width: "40%",
      borderRadius: "8px",
      "@media (max-width: 600px)": {
        borderRadius: 0,
      },
    },
  },

  formContainer: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },

  boxContainer: {
    padding: "16px",
    borderBottom: "1px solid #e0e0e0",
    backgroundColor: colors.grey[300],
  },

  typography: {
    fontSize: "16px !important",
    fontWeight: 600,
  },

  box: {
    padding: "20px !important",
    flexGrow: 1,
    overflowY: "auto",
    "&:focus": {
      outline: "none",
    },
  },

  glossaryTextField: {
    marginBottom: "8px",
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
      "& .MuiInputBase-input": {
        color: colors.common.black,
      },
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: colors.common.black,
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: colors.grey[400],
      },
    },
  },

  inputLabel: {
    "&.Mui-focused": {
      color: colors.grey[600],
    },
  },
  footerBox: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: "8px 16px",
    backgroundColor: colors.grey[100],
    display: "flex !important",
    gap: 8,
    justifyContent: "flex-end",
    zIndex: 9999999,
  },
}));
