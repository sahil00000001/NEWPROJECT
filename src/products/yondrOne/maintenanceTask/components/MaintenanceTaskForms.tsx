import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

import { useMaintenanceTaskStyles } from "../MaintenanceTaskStyles";
import MaintenanceTaskFormHandler from "../handlers/MaintenanceTaskFormHandlers";
import { TestId } from "../constants/MaintenanceTaskConstants";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";
import Button from "../../../../components/formComponents/Button";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import CheckBox from "../../../../components/formComponents/CheckBox";
import { useForm, useWatch } from "react-hook-form";

const MaintenanceTaskForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  maintenanceAttributes,
}: any) => {
  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    isSubmitting,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
    isAssetTypeSelected,
  } = MaintenanceTaskFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
  });
  const { t } = useTranslation(["common", "maintenanceTasks"]);
  const colors = palette();
  const classes = useMaintenanceTaskStyles();
  const { setValue } = useForm();
  const isInHouse = useWatch({ control, name: "isInHouse" });

  const autocompleteCustomSx = {
    width: "100%",
    "& .MuiFormHelperText-root": {
      margin: "0 !important",
      marginTop: "0 !important",
      marginBottom: "0 !important",
    },
  };

  return (
    <Box className={classes?.maintenanceformcontainer}>
      <Box className={classes?.maintenanceforminnercontainer}>
        {defaultValues?.id === 0 ? (
          <Typography className={classes.maintenanceformtypography}>
            {t("AddMaintenanceTask", { ns: ["maintenanceTasks"] })}
          </Typography>
        ) : (
          <Typography className={classes.maintenanceformtypography}>
            {t("EditMaintenanceTask", { ns: ["maintenanceTasks"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes?.formContainer}
        sx={{marginTop: "-5px !important"}}>
        <form onSubmit={handleSubmit(onSubmit)} id="maintenanceForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          
          <Box className={classes?.maintenanceinputGroupGrid}>
            <Box sx={autocompleteCustomSx}>
              <CAutocomplete
                name="assetTypeId"
                control={control}
                defaultValue={defaultValues?.assetTypeId}
                datatestid={TestId?.assetTypeId}
                label={`${t("assetType", { ns: ["maintenanceTasks"] })}`}
                isRequired={true}
                disabled={defaultValues?.id > 0}
                options={maintenanceAttributes?.assetTypes}
              />
            </Box>
            <Box sx={autocompleteCustomSx}>
              <CAutocomplete
                name="levelOfRiskId"
                control={control}
                defaultValue={defaultValues?.levelOfRiskId}
                datatestid={TestId?.levelOfRiskId}
                label={`${t("LevelOfRisk", { ns: ["maintenanceTasks"] })}`}
                isRequired={true}
                options={maintenanceAttributes?.levelOfRisk}
                disabled={!isAssetTypeSelected}
              />
            </Box>
          </Box>

          <Box className={classes?.maintenanceinputGroupGrid}>
            <Box className={classes?.leftColumnContainer}>
              <CInput
                name="name"
                placeholder={t("namePlaceholder", { ns: ["maintenanceTasks"] })}
                control={control}
                formData={defaultValues}
                errors={errors}
                backGroundColor={colors?.common?.white}
                datatestid={TestId?.name}
                label={`${t("taskName", { ns: ["maintenanceTasks"] })}`}
                isRequired={true}
                maxLength={1999}
                disabled={!isAssetTypeSelected}
                multiline={true}
                rows={5}
              />
            </Box>

            <Box className={classes?.rightColumnContainer}>
              <Box sx={autocompleteCustomSx}>
                <CAutocomplete
                  name="standardFrequencyId"
                  control={control}
                  defaultValue={defaultValues?.standardFrequencyId}
                  datatestid={TestId?.standardFrequencyId}
                  label={`${t("FrequencyUnit", { ns: ["maintenanceTasks"] })}`}
                  options={maintenanceAttributes?.frequencies}
                  disabled={!isAssetTypeSelected}
                  isRequired={true}
                />
              </Box>
              <Box sx={autocompleteCustomSx}>
                <CAutocomplete
                  name="vendorId"
                  control={control}
                  defaultValue={defaultValues?.vendorId}
                  datatestid={TestId?.vendorId}
                  label={`${t("vendor", { ns: ["maintenanceTasks"] })}`}
                  options={
                    isInHouse ? undefined : maintenanceAttributes?.vendorManagements
                  }
                  disabled={isInHouse || !isAssetTypeSelected}
                  isRequired={true}
                />
              </Box>
              <Box className={classes?.checkboxContainer}>
                <CheckBox
                  name="isInHouse"
                  control={control}
                  formData={defaultValues?.isInHouse}
                  errors={errors}
                  datatestid={TestId?.isInHouse}
                  label={t("In House", { ns: ["maintenanceTasks"] })}
                  onChange={(e: any) =>
                    setValue("isInHouse", e.target.checked, { shouldDirty: true })
                  }
                  disabled={!isAssetTypeSelected}
                />
                <CheckBox
                  name="statutoryCompliance"
                  control={control}
                  formData={defaultValues?.statutoryCompliance}
                  errors={errors}
                  datatestid={TestId?.statutoryCompliance}
                  label={t("statutoryCompliance", { ns: ["maintenanceTasks"] })}
                  disabled={!isAssetTypeSelected}
                />
              </Box>
            </Box>
          </Box>

          <Box className={classes?.maintenanceformactionButtons}>
            <Button
              variant="outlined"
              type="button"
              customStyle={{ marginRight: "8px" }}
              data-testid={TestId?.cancelbtn}
              onClick={() => {
                isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
              }}
              label={t("cancel", { ns: ["common"] })}
            />
            <Button
              onClick={onSubmit}
              variant="contained"
              type="submit"
              form="maintenanceForm"
              data-testid={TestId?.savebtn}
              label={t("save", { ns: ["common"] })}
              disabled={!isValid || !isDirty || isSubmitting}
            />
          </Box>
        </form>
      </Box>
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

export default MaintenanceTaskForm;