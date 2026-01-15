import React from "react";
import { Box, Typography, Grid, Container, Button } from "@mui/material";
import { Link } from "react-router-dom";
import styles from "./WelcomeStyles";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RootState } from "../../store/Store";
import { useThemeContext } from "../../theme/ThemeProvider";

const Welcome: React.FC<any> = ({ myDashboard }: any) => {
  const { t } = useTranslation(["home"]);
  const { mode } = useThemeContext();
  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );
  const appName = import.meta.env.VITE_APP_NAME;
  return (
    <Box sx={styles.rootBox}>
      <Container maxWidth="md">
        <Typography variant="h3" sx={styles.titleTypography}>
          {t("welcomeTo", { ns: ["home"] })}{" "}
          <img
            src={"/image/generic/YondrOne-logo.svg"}
            alt="Logo"
            style={{
              marginRight: "8px",
              verticalAlign: "middle",
              marginBottom: "8px",
              filter:
                mode === "light"
                  ? "brightness(0) saturate(100%) invert(25%) sepia(13%) saturate(709%) hue-rotate(125deg) brightness(96%) contrast(89%)"
                  : "none",
            }}
          />
        </Typography>
        <Grid
          container
          spacing={4}
          justifyContent="center"
          alignItems="center"
          textAlign="center"
          sx={styles.gridContainer}
        >
          <Grid item xs={11} sm={8} md={8} lg={6} xl={5}>
            <Box
              component="img"
              src={mode === "light" ? "/image/clientPortal/CP_Theme_Welcome.svg" : "/image/generic/Welcome.svg"}
              alt="Logo"
              sx={styles.imageBox}
            />
          </Grid>
          <Grid item xs={11} md={7} lg={5} xl={5}>
            <Typography variant="body1" sx={styles.bodyTypography} paragraph>
              {appName == "ClientPortal"
                ? t("welcomeTextClient", { ns: ["home"] })
                : t("welcomeText", { ns: ["home"] })}
            </Typography>
          </Grid>
        </Grid>
        {myDashboard && (
          <>
            <Typography variant="h6" sx={styles.footerTypography}>
              {t("welcomeSubText", { ns: ["home"] })}
            </Typography>
            <Box display="flex" justifyContent="center" mt={2}>
              <Button
                size="small"
                variant="contained"
                component={Link}
                to={`/${defaultSite}/my-dashboard`}
                sx={styles.configureButton}
              >
                {t("configureDashboard", { ns: ["home"] })}
              </Button>
            </Box>
          </>
        )}
      </Container>
    </Box>
  );
};
export default Welcome;
