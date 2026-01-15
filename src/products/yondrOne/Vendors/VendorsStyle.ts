import { makeStyles } from "@mui/styles";
import { palette } from "../../../theme/palette";
import { Theme } from "@mui/material";

const colors = palette();

export const useVendorsStyles = makeStyles((theme: Theme) => ({
  VendorsContainer: {
    backgroundColor: "#f5f5f5",
    height: "100%",
    minWidth: "100%",
    paddingTop: "15px",
  },

  tableContainer: {
    paddingTop: 20,
    borderRadius: 15,
    backgroundColor: colors.grey[200],
  },

  vendorformcontainer: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },

  vendorforminnercontainer: {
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

  inputGroup: {
    display: "flex",
    gap: theme.spacing(2),
    marginTop: 10,
  },

  vendorButtons: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: "16px",
    backgroundColor: colors.grey[100],
    display: "flex",
    justifyContent: "flex-end",
  },
}));
