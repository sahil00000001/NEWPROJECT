import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

import { useMaintenanceTaskStyles } from "../../maintenanceTask/MaintenanceTaskStyles";
import { PROBLEM, TestId } from "../constants/faultCodeDetailsConstants";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";
import Button from "../../../../components/formComponents/Button";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import useFaultCauseFormHandler from "../handler/faultCauseFormHandler";

const FaultCodesForm: React.FC<any> = ({
  defaultValues,
  faultCodeId,
  handleDrawerClose,
  updateList,
  faultCauseTypeAttributes,
}: any) => {
  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    isSubmitting,
    watchedInputValues,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
  } = useFaultCauseFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    faultCodeId,
  });
  const { t } = useTranslation(["common", "faultCodes"]);
  const colors = palette();
  const classes = useMaintenanceTaskStyles();

  return (
    <Box className={classes?.maintenanceformcontainer}>
      <Box className={classes?.maintenanceforminnercontainer}>
        {defaultValues?.id === 0 ? (
          <Typography className={classes.maintenanceformtypography}>
            {t("AddFailure", { ns: ["faultCodes"] })}
          </Typography>
        ) : (
          <Typography className={classes.maintenanceformtypography}>
            {t("EditFailure", { ns: ["faultCodes"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes?.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="faultCauseForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          <Box className={classes?.maintenanceinputGroup}>
            <CInput
              name="faultCode"
              placeholder={t("faultCodePlaceholder", { ns: ["faultCodes"] })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors?.common?.white}
              datatestid={TestId?.name}
              disabled={true}
              label={`${t("FaultCode", { ns: ["faultCodes"] })}`}
              isRequired={true}
            />
            <CAutocomplete
              name="type"
              control={control}
              defaultValue={defaultValues?.type}
              datatestid={TestId?.type}
              label={`${t("Type", { ns: ["faultCodes"] })}`}
              options={faultCauseTypeAttributes ?? []}
              isRequired={true}
              disabled={!(defaultValues?.id === 0)}
            />
          </Box>
          <Box className={classes?.maintenanceinputGroup}>
            <CInput
              name="name"
              placeholder={t("namePlaceholder", { ns: ["faultCodes"] })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors?.common?.white}
              datatestid={TestId?.name}
              label={`${t("Name", { ns: ["faultCodes"] })}`}
              isRequired={true}
            />
          </Box>
          <Box className={classes?.maintenanceinputGroup}>
            <CInput
              name="description"
              placeholder={t("descriptionPlaceholder", { ns: ["faultCodes"] })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors?.common?.white}
              datatestid={TestId?.description}
              label={`${t("Description", { ns: ["faultCodes"] })}`}
              isRequired={true}
            />
          </Box>
          {watchedInputValues.type === PROBLEM && (
            <Box className={classes?.maintenanceinputGroup}>
              <CInput
                name="recommendation"
                placeholder={t("recommendationPlaceholder", {
                  ns: ["faultCodes"],
                })}
                control={control}
                formData={defaultValues}
                errors={errors}
                multiline={true}
                backGroundColor={colors?.common?.white}
                datatestid={TestId?.description}
                label={`${t("Recommendation", { ns: ["faultCodes"] })}`}
              />
            </Box>
          )}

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
              form="faultCauseForm"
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

export default FaultCodesForm;
