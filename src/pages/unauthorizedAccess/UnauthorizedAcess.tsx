import React from "react";
import { ICONS } from "../../assets/Icons";
// import { Box } from "@mui/material";
import Button from "../../components/formComponents/Button";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../store/Store";
import { useLocation } from "react-router-dom";
import { t } from "i18next";
import "../accessAndRoute.scss";

const UnauthorizedAccess: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const allSites = useSelector((store: RootState) => store.appState.allSites);
  
  const pathname = location.pathname.replace("/", "");
  const isPathInAllSites = allSites?.some((site: string) => site === pathname);

  const handleHomeNavigation = () => {
    navigate("/home");
  };

  const shouldShowUnauthorized = !isPathInAllSites || pathname === "unauthorized";

  return (
    <>
      {shouldShowUnauthorized && allSites.length > 0 ? (
        <div className="accessDivContainer">
          <div className="accessInnerContainer">
            <img src={ICONS.LOGO} alt="Logo" className="logo" />
            <div className="accessContainer">
              <h2 className="unauthorized-message">
                {t("unauthorizedAccess", { ns: ["common"] })}
              </h2>
              
              <div className="cloud-image">
                <img 
                  src={ICONS.NO_ACCESS} 
                  alt="No Access"
                />
              </div>
              <Button
                label="Go to Home Page"
                variant="contained"
                onClick={handleHomeNavigation}
                className="home-button"
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default UnauthorizedAccess;