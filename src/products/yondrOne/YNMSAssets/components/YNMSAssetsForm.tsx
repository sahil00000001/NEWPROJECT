import React, { useCallback } from "react";
import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import Typography from "@mui/material/Typography";
import Button from "../../../../components/formComponents/Button";
import AssetFormHandler from "../handlers/YNMSAssetsFormHandler";
import AssetDetails from "./YNMSAssetsDetails";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import ErrorBoundary from "../../../../components/utils/ErrorBoundary";
import { TestId } from "../constants/YNMSAssetsConstants";

const AssetForm: React.FC<any> = ({
  rowId,
  assetOptions,
  handleDrawerClose,
  updateList,
}) => {
  const { t } = useTranslation(["assetregister"]);
  const {
    onSubmit,
    dialogCancelContent,
    assetDetailsData,  
    isFormValid,
    isDirty,
    warningDialogOpen,
    setAssetSubmitData,
    setWarningDialogOpen,
    handleAssetDetailsFormStateChange,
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
            {t("addNewAsset", { ns: ["ynms"] })}
          </Typography>
        ) : (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("EditAsset", { ns: ["ynms"] })}
          </Typography>
        )}
      </Box>

      {/* Form area - NO ACCORDION */}
      <Box sx={{ padding: "30px 20px 12px 20px", overflowY: "auto", flex: 1 }}>
        {/* Direct form without accordion wrapper */}
        <Box sx={{ marginBottom: "80px" }}>
          <ErrorBoundary>
            <AssetDetails
              defaultValues={assetDetailsData}
              onInputChange={handleInputChange}
              onFormStateChange={handleAssetDetailsFormStateChange}
              assetOptions={assetOptions}
            />
          </ErrorBoundary>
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
    </Box>
  );
};

export default AssetForm;