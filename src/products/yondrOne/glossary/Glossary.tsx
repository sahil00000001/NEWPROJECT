import React from "react";
import Overview from "./components/overview/Overview";
import useGlossaryHandler from "./handlers/GlossaryHandler";
import {
  Button,
  Container,
  Typography,
  Box,
  Tabs,
  Tab,
  styled,
  Drawer,
} from "@mui/material";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import { useTranslation } from "react-i18next";
import Management from "./components/management/Management";
import { MANAGEMENT, OVERVIEW } from "./constants/GlossaryConstant";
import ManagementHandler from "./handlers/ManagementHandler";
import GlossaryForm from "./components/GlossaryForm";
import AddIcon from "@mui/icons-material/Add";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import {useGlossaryStyles} from "./GlossaryStyles";
import './components/Glossary.scss' ;
import { TestId } from "./constants/GlossaryConstant";
import { useNavigate } from "react-router-dom";

const Glossary: React.FC = () => {
  const { t } = useTranslation(["common", "glossary"]);

  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "40%",
      top: "64px",
         height: "calc(100vh - 64px - 28px)", 
    maxHeight: "calc(100vh - 64px - 28px)",
      borderRadius: "8px",
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
    },
  }));
  const {
    breadcrumbs,
    selectedTab,
    handleChange,
    glossaryData,
    fetchTerms,
    hasGlossaryPermission,
  } = useGlossaryHandler();
  const {
    managementTableInfo,
    confirmationOpen,
    handleDialogDelete,
    handleDialogCancel,
    dialogContent,
    handleDelete,
    onSubmit,
    handleAdd,
    handleCancel,
    glossaryValues,
    schema,
    isSubmitDisabled,
    setGlossaryValues,
    drawerOpen,
    disabled,
    name,
    handleEdit,
    isSubmitting,
  } = ManagementHandler(glossaryData, fetchTerms);
  const classes = useGlossaryStyles();
  const Navigate = useNavigate();
  if (!hasGlossaryPermission.View) {
    Navigate("/unauthorized");
  }
  return (
    <>
      <Container
      className = {classes.glossaryContainer}
        component="div"
      >
        <div className="glossary-container">
          <Box>
            <div className={classes.innerContainer}>
              <Typography
                className="glossaryTitle"
              >
               {t("glossary", { ns: ["common", "glossary"] })}
            </Typography>
           {hasGlossaryPermission.Create && (
                <Button
                className="glossarybtn"
                  variant="contained"
                  data-testId={TestId.glossarybtn}
                  startIcon={<AddIcon />}
                  onClick={() => handleAdd(true)}
                >
                  {t("createGlossary", { ns: ["common", "glossary"] })}
                </Button>
              )}
            </div>
            <CustomSeparator data={breadcrumbs} />
            <Box className={classes.glossaryBread}
            >
              <Tabs
                value={selectedTab}
                onChange={handleChange}
                classes={{ indicator: classes.tabsIndicator }}
              >
                <Tab
                  label={t(OVERVIEW, { ns: ["common", "glossary"] })}
                  value={OVERVIEW}
                  className={
                  selectedTab === OVERVIEW ? classes.selectedTab : classes.normalTab}
                />
                <Tab
                  label={t(MANAGEMENT, { ns: ["common", "glossary"] })}
                  value={MANAGEMENT}
                  className={
                    selectedTab === MANAGEMENT ? classes.selectedTab : classes.normalTab
                  }
                />
              </Tabs>
              <Box className={classes.tabContainer}>
                {selectedTab === OVERVIEW && (
                  <Overview glossaryData={glossaryData} />
                )}
                {selectedTab === MANAGEMENT && (
                  <Management
                    glossaryData={glossaryData}
                    managementTableInfo={managementTableInfo}
                    confirmationOpen={confirmationOpen}
                    handleDialogDelete={handleDialogDelete}
                    handleDialogCancel={handleDialogCancel}
                    dialogContent={dialogContent}
                    handleDelete={handleDelete}
                    isDeleting={disabled}
                    name={name}
                    handleEdit={handleEdit}
                    onSubmit={onSubmit}
                    fetchTerms={fetchTerms}
                  />
                )}
              </Box>
            </Box>
          </Box>
        </div>
      </Container>
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(reason) => {
          if (reason !== "backdropClick") {
            return;
          }
          handleAdd(false);
        }}
      >
        <GlossaryForm
          handleCancel={handleCancel}
          formData={glossaryValues}
          onSubmit={onSubmit}
          schema={schema}
          isSubmitDisabled={isSubmitDisabled}
          initialValues={setGlossaryValues}
          isSubmitting={isSubmitting}
        />
      </CustomDrawer>
      <DeleteConfirmationPopup
        open={confirmationOpen}
        dialogCancelContent={dialogContent}
        handleCancel={handleDialogCancel}
        handleClose={handleDialogDelete}
        data={name}
        disabled={disabled}
      />
    </>
  );
};

export default Glossary;