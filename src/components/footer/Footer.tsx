// Footer.tsx
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import FooterHandler from "./handlers/FooterHandlers";
import "./Footer.scss";

export default function Footer() {
  const { footerVisible, footerText } = FooterHandler();

  if (!footerVisible) {
    return null;
  }

  return (
    <Box
      className="yondr-footer-container"
      sx={{
        width: "100%",
        backgroundColor: "#000",
        margin: 0,
        padding: 0,
        
        marginLeft: "-1px",
      }}
    >
      <Toolbar
        sx={{
          // minHeight: "20px !important",
          // padding: "3px 10px !important",
        }}
      >
        <div className="footer-content" style={{ width: "100%" }}>
          <Typography
            variant="body1"
            component="div"
            className="footer-text"
            sx={{
              color: "#fff",
              fontWeight: 500,
              fontSize: "16px",
              letterSpacing: "0.5px",
            }}
          >
            {footerText}
          </Typography>
        </div>
      </Toolbar>
    </Box>
  );
}
 