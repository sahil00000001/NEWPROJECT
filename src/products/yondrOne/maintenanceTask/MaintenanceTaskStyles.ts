import { Drawer, Theme } from "@mui/material";
import { makeStyles, styled } from "@mui/styles";
import { palette } from "../../../theme/palette";

const colors = palette();

export const useMaintenanceTaskStyles = makeStyles((theme: Theme) => ({
  maintenanceContainer: {
    backgroundColor: "#f5f5f5",
    height: "100%",
    width: "100%",
    paddingTop: "15px",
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
    color: colors?.primary?.main,
  },
  tableContainer: {
    paddingTop: 20,
    borderRadius: 15,
    backgroundColor: colors?.grey?.[200],
  },
  dialogTitle: {
    backgroundColor: colors?.grey?.[400],
    fontSize: "16px !important",
    padding: "10px 22px !important",
    color: colors?.grey?.[800],
  },
  maintenanceicon: {
    fontSize: "18px",
  },
  maintenanceformtypography: {
    fontWeight: "600 !important",
  },
  maintenanceformcontainer: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  maintenanceforminnercontainer: {
    backgroundColor: colors?.grey?.[1000],
    padding: "23px 20px 20px 20px",
    borderBottom: "1px solid " + colors?.grey?.[300],
  },
  formContainer: {
    padding: "30px 20px 12px 20px",
    overflowY: "scroll",
    flex: 1,
    marginBottom: "100px",
  },
  maintenanceinputGroup: {
    display: "flex",
    gap: theme.spacing(2),
    marginTop: 6,
  },
  maintenanceformactionButtons: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: "16px",
    backgroundColor: colors?.grey?.[100],
    display: "flex",
    justifyContent: "flex-end",
  },
  boxContainer: {
    padding: theme.spacing(2),
    position: "relative",
    backgroundColor: colors?.grey?.[100],
  },
  closeButton: {
    right: 8,
    top: 3,
    color: colors?.grey?.[500],
  },
  closeIcon: {
    right: 8,
    top: 3,
    color: colors?.grey?.[800],
  },
  filterLabels: {
    textTransform: "uppercase",
    fontWeight: "500 !important",
    fontSize: "14px !important",
  },
  
  maintenanceForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    minHeight: 'fit-content',
  },
  
  maintenanceinputGroupGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "24px",
    alignItems: 'start',
  },
  
  leftColumnContainer: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    
    '& .MuiFormControl-root': {
      width: '100%',
    },
    
    '& textarea': {
      resize: 'both !important',
      minWidth: '100%',
      width: '100% !important',
      boxSizing: 'border-box',
    },
  },
  
  rightColumnContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  
  checkboxContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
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
    backgroundColor: colors?.grey?.[100],
  },
}));