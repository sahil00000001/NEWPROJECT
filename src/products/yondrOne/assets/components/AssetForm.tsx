import React, { useCallback } from "react";
import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Button from "../../../../components/formComponents/Button";
import AssetFormHandler from "../handlers/assetsFormHandler";
import AssetConfigureDates from "./ConfigureDates";
import AssetDetails from "./AssetDetails";
import AssetLocationAttributes from "./AssetLocationAttributes";
import AssetConditionCapacities from "./AssetConditionCapacities";
import AssetOthers from "./AssetOthers";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import ErrorBoundary from "../../../../components/utils/ErrorBoundary";
import { TestId } from "../constants/AssetsConstants";
import AssetApprovalModal from "./AssetApprovalModal";

const AssetForm: React.FC<any> = ({
  rowId,
  assetOptions,
  handleDrawerClose,
  updateList,
  location,
  parentAsset,
}) => {
  const { t } = useTranslation(["assetregister"]);
  const {
    onSubmit,
    dialogCancelContent,
    assetDetailsData,
    assetOthersData,
    assetDatesData,
    assetSubmitData,
    assetVariationFactorsJson,
    isFormValid,
    isDirty,
    assetConditionData,
    warningDialogOpen,
    assetLocationData,
    setAssetSubmitData,
    handleAssetConditionFormStateChange,
    setWarningDialogOpen,
    handleAssetLocationFormStateChange,
    handleAssetDetailsFormStateChange,
    handleAssetOtherFormStateChange,
    handleAssetDateFormStateChange,
    approvalModalOpen,
    handleSubmitApproval,
    handleApprovalModalClose,
  } = AssetFormHandler({ rowId, handleDrawerClose, updateList });
  const colors = palette();

  const handleInputChange = useCallback((newValue: any) => {
    for (const key in newValue) {
      if (typeof newValue[key] === "string") {
        newValue[key] = newValue[key].trim();
      } else if (typeof newValue[key] === "object" && newValue[key] !== null) {
        for (const nestedKey in newValue[key]) {
          if (typeof newValue[key][nestedKey] === "string") {
            newValue[key][nestedKey] = newValue[key][nestedKey].trim();
          }
        }
      }
    }
    for (const key in newValue) {
      if (typeof newValue[key] === "string") {
        newValue[key] = newValue[key].trim();
      } else if (typeof newValue[key] === "object" && newValue[key] !== null) {
        for (const nestedKey in newValue[key]) {
          if (typeof newValue[key][nestedKey] === "string") {
            newValue[key][nestedKey] = newValue[key][nestedKey].trim();
          }
        }
      }
    }
    setAssetSubmitData((prevData: any) => {
      const updatedData = { ...prevData, ...newValue };
      if (JSON.stringify(prevData) !== JSON.stringify(updatedData)) {
        return updatedData;
      }
      return prevData;
    });
  }, []);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Form header area */}
      <Box
        sx={{
          backgroundColor: colors.grey[1000],
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
        }}
      >
        {rowId === 0 ? (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("addNewAsset", { ns: ["assetregister"] })}
          </Typography>
        ) : (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("EditAsset", { ns: ["assetregister"] })}
          </Typography>
        )}
      </Box>
      {/* Form area */}
      <Box sx={{ padding: "30px 20px 12px 20px", overflowY: "auto", flex: 1 }}>
        <Typography sx={{ fontWeight: "bold" }}></Typography>
        {/* Form input area starts here */}
        <Box sx={{ marginBottom: "80px" }}>
          {/* 5 sets of accordion starts here */}

          {/* 1st accordion : Asset Detail */}
          <Accordion className="asset-accordion" defaultExpanded>
            {/* Accordion Header*/}
            <AccordionSummary
              className="accordion-header"
              expandIcon={<ExpandMoreIcon />}
              aria-controls="panel1-content"
              id="panel1-header"
              sx={{ backgroundColor: colors.grey[1000] }}
            >
              {/* Accordion Header Title*/}
              <Typography sx={{ fontWeight: "medium" }}>
                {t("AssetDetail", { ns: ["assetregister"] })}
              </Typography>
            </AccordionSummary>
            {/* Accordion Content*/}
            <AccordionDetails sx={{ backgroundColor: colors.grey[1200] }}>
              {/* Calling the 1st part of the form i.e. AssetDetails */}
              <ErrorBoundary>
                <AssetDetails
                  defaultValues={assetDetailsData}
                  onInputChange={handleInputChange}
                  onFormStateChange={handleAssetDetailsFormStateChange}
                  assetOptions={assetOptions}
                  parentAsset={parentAsset}
                />
              </ErrorBoundary>
            </AccordionDetails>
          </Accordion>
          {/* 2nd accordion : Asset Location */}
          <Accordion className="asset-accordion">
            <AccordionSummary
              className="accordion-header"
              expandIcon={<ExpandMoreIcon />}
              aria-controls="panel2-content"
              id="panel2-header"
              sx={{ backgroundColor: colors.grey[1000] }}
            >
              <Typography sx={{ fontWeight: "medium" }}>
                {t("AssetLocation", { ns: ["assetregister"] })}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ backgroundColor: colors.grey[1200] }}>
              <ErrorBoundary>
                {/* Calling the 2nd part of the form i.e. AssetLocationAttributes */}
                <AssetLocationAttributes
                  defaultValues={assetLocationData}
                  onInputChange={handleInputChange}
                  onFormStateChange={handleAssetLocationFormStateChange}
                  assetOptions={assetOptions}
                  location={location}
                />
              </ErrorBoundary>
            </AccordionDetails>
          </Accordion>

          <Accordion className="asset-accordion">
            <AccordionSummary
              className="accordion-header"
              expandIcon={<ExpandMoreIcon />}
              aria-controls="panel3-content"
              id="panel3-header"
              sx={{ backgroundColor: colors.grey[1000] }}
            >
              <Typography sx={{ fontWeight: "medium" }}>
                {t("AssetConditionCapacities", {
                  ns: ["assetregister"],
                })}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ backgroundColor: colors.grey[1200] }}>
              <ErrorBoundary>
                <AssetConditionCapacities
                  defaultValues={assetConditionData}
                  onInputChange={handleInputChange}
                  onFormStateChange={handleAssetConditionFormStateChange}
                  assetOptions={assetOptions}
                />
              </ErrorBoundary>
            </AccordionDetails>
          </Accordion>

          <Accordion className="asset-accordion">
            <AccordionSummary
              className="accordion-header"
              expandIcon={<ExpandMoreIcon />}
              aria-controls="panel5-content"
              id="panel5-header"
              sx={{ backgroundColor: colors.grey[1000] }}
            >
              <Typography sx={{ fontWeight: "medium" }}>
                {t("ConfigureDates", { ns: ["assetregister"] })}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ backgroundColor: colors.grey[1200] }}>
              <ErrorBoundary>
                <AssetConfigureDates
                  AssetConfigureDates={assetSubmitData}
                  defaultValues={assetDatesData}
                  onInputChange={handleInputChange}
                  onFormStateChange={handleAssetDateFormStateChange}
                />
              </ErrorBoundary>
            </AccordionDetails>
          </Accordion>

          <Accordion className="asset-accordion">
            <AccordionSummary
              className="accordion-header"
              expandIcon={<ExpandMoreIcon />}
              aria-controls="panel6-content"
              id="panel6-header"
              sx={{ backgroundColor: colors.grey[1000] }}
            >
              <Typography sx={{ fontWeight: "medium" }}>
                {t("Others", { ns: ["assetregister"] })}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ backgroundColor: colors.grey[1200] }}>
              <ErrorBoundary>
                <AssetOthers
                  defaultValues={assetOthersData}
                  onInputChange={handleInputChange}
                  onFormStateChange={handleAssetOtherFormStateChange}
                  options={assetVariationFactorsJson}
                />
              </ErrorBoundary>
            </AccordionDetails>
          </Accordion>
        </Box>
        {/* End of form input area */}

        {/* Button Area. Submit & cancel */}
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "16px",
            backgroundColor: colors.grey[100],
            display: "flex",
            justifyContent: "flex-end",
            zIndex: "99999",
          }}
        >
          <Button
            variant="outlined"
            type="button"
            customStyle={{ marginRight: "8px" }}
            onClick={() => {
              isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
            }}
            label={t("DeleteCancel", { ns: ["assetregister"] })}
            datatestid={TestId.cancelbtn}
          />

          <Button
            onClick={onSubmit}
            variant="contained"
            type="submit"
            disabled={!isFormValid || !isDirty}
            form="siteForm"
            label={t("Save", { ns: ["assetregister"] })}
            datatestid={TestId.savebtn}
          />
        </Box>
      </Box>
      {/* Dialog modal area */}
      <DeleteConfirmationPopup
        open={warningDialogOpen}
        dialogCancelContent={dialogCancelContent}
        handleCancel={() => setWarningDialogOpen(false)}
        handleClose={() => handleDrawerClose()}
        warning={true}
      />
      {/* Asset Approval Modal */}
      <AssetApprovalModal
        open={approvalModalOpen}
        onClose={handleApprovalModalClose}
        onApprove={handleSubmitApproval}
      />
    </Box>
  );
};

export default AssetForm;
