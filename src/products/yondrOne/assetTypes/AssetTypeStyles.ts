import { Theme } from "@mui/material";
import { makeStyles } from "@mui/styles";
import { palette } from "../../../theme/palette";

const colors = palette();
export const useAssetTypeStyle: any = makeStyles((theme: Theme) => ({
  assetTypesContainer: {
    backgroundColor: "#f5f5f5",
    height: "100%",
    minWidth: "100%",
    paddingTop: "15px",
  },
  icon: {
    fontSize: "18px",
  },
  assetypediv: {
    paddingTop: "15px",
  },
  tableContainer: {
    paddingTop: 20,
    borderRadius: 15,
    backgroundColor: colors.grey[200],
  },
  assetTypeforminnerContainer: {
    backgroundColor: colors.grey[1000],
    padding: "23px 20px 20px 20px",
    borderBottom: "1px solid " + colors.grey[300],
  },

  assetTypeformtitle: {
    fontWeight: "600 !important",
  },

  formContainer: {
    padding: "30px 20px 12px 20px",
    overflowY: "auto",
    flex: 1,
  },

  assetTypeInputBox1: {
    display: "flex",
    gap: theme.spacing(2),
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(2),
  },

  assetTypeinputbox2: {
    display: "flex",
    gap: theme.spacing(2),
    marginTop: theme.spacing(2),
  },

  assetTypebtncontainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: theme.spacing(2),
    backgroundColor: colors.grey[100],
    display: "flex",
    justifyContent: "flex-end",
  },
  filterLabels: {
    textTransform: "uppercase",
    fontWeight: "500 !important",
    fontSize: "14px !important",
  },
}));
