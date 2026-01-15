import React from "react";
import { ICONS } from "../../assets/Icons";
// import { palette } from "../../theme/palette";
// import { Box } from "@mui/material";
import Button from "../../components/formComponents/Button";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../store/Store";
import { useLocation } from "react-router-dom";
import { t } from "i18next";
import "../accessAndRoute.scss";

const PageNotFound: React.FC = () => {
  // const colors = palette();

  const Navigate = useNavigate();
  let location = useLocation();
  const handleHomeNavigation = () => {
    Navigate("/home");
  };
  const allSites = useSelector((store: RootState) => store.appState.allSites);
  const pathname = location.pathname.replace("/", "");
  const isPathInAllSites = allSites?.some((site: string) => site === pathname);

  return (
    <>
      {!isPathInAllSites && allSites.length > 0 ? (
        <div className="accessDivContainer">
          <div className="accessInnerContainer">
            <img src={ICONS.LOGO} alt="Logo" className="logo" />
            <div className="accessContainer">
              <h2 className="unauthorized-message">
                {t("pageNotFound", { ns: ["common"] })}
              </h2>
              
              <div className="cloud-image">
                <img 
                  src={ICONS.PageNotFound} 
                  alt={t("pageNotFound", { ns: ["common"] })}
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
      ) : (
        ""
      )}
    </>
  );
};

export default PageNotFound;