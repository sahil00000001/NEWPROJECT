import React from "react";
import { ICONS } from "../../assets/Icons";
import { palette } from "../../theme/palette";
import { Box } from "@mui/material";

const NoAccess: React.FC = () => {
  const colors = palette();
  return (
    <>
      <Box component="div" className="loginContainer">
        <div className="login">
          <img src={ICONS.LOGO} />
          <Box
            component="div"
            className="sso-login"
            sx={{ backgroundColor: colors.grey[700] }}
          >
            <div className="cload-image">
              <img src={ICONS.SSO} />
            </div>
            <h5 style={{ color: "red" }}>
              User is not authorized to access this application.
            </h5>
          </Box>
        </div>
      </Box>
    </>
  );
};

export default NoAccess;
