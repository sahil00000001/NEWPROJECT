import { SxProps, Theme } from "@mui/material";

const styles = {
  rootBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "85vh",
    marginTop: 2,
    backgroundColor: "#FFFFFF",
    paddingY: 4,
    maxWidth: "96%",
    marginX: "auto",
  } as SxProps<Theme>,

  titleTypography: {
    fontWeight: 300,
    color: "#5F5F5F",
    letterSpacing: 1,
    justifyContent: "center",
    fontSize: { xs: "28px", sm: "35px", md: "42px" },
    textAlign: "center",
    marginTop: { xs: 1, sm: -3, md: -1, lg: 3, xl: -5 },
  } as SxProps<Theme>,

  gridContainer: {
    marginTop: { xs: 1, md: 4, lg: 1, xl: 3 },
  } as SxProps<Theme>,

  imageBox: {
    width: "100%",
    maxWidth: { xs: "380px", sm: "450px", md: "600px", lg: "700px", xl: "600px" },
    marginBottom: { xs: 0 },
  } as SxProps<Theme>,

  bodyTypography: {
    color: "#797979",
    fontSize: { xs: "16px", sm: "18px", md: "20px", lg: "17px", xl: "23px" },
    marginBottom: 1,
    textAlign: "justify",
    fontWeight: 200,
  } as SxProps<Theme>,

  footerTypography: {
    color: "#FA4616",
    fontSize: { xs: "16px", sm: "18px", md: "20px", lg: "17px", xl: "23px" },
    marginTop: { xs: 1, xl: 4 },
    textAlign: "center",
    justifyContent: "center",
    fontWeight: 400,
  } as SxProps<Theme>,

  configureButton: {
    backgroundColor: "#FA4616",
    textTransform: "capitalize",
    borderRadius: "5px",
    "&:hover": {
      backgroundColor: "#D94A13",
      color: "#FFFFFF",
    },
  } as SxProps<Theme>,
};

export default styles;