import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

import { useMaintenanceTaskStyles } from "../../maintenanceTask/MaintenanceTaskStyles";
import { TestId } from "../constants/faultCodesConstants";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";
import Button from "../../../../components/formComponents/Button";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import useFaultCodesFormHandler from "../handler/faultCodesFormHandler";

const FaultCodesForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  disciplineAttributes,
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
  } = useFaultCodesFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
  });
  const { t } = useTranslation(["common", "faultCodes"]);
  const colors = palette();
  const classes = useMaintenanceTaskStyles();

  return (
    <Box className={classes?.maintenanceformcontainer}>
      <Box className={classes?.maintenanceforminnercontainer}>
        {defaultValues?.id === 0 ? (
          <Typography className={classes.maintenanceformtypography}>
            {t("AddFaultCode", { ns: ["faultCodes"] })}
          </Typography>
        ) : (
          <Typography className={classes.maintenanceformtypography}>
            {t("EditFaultCode", { ns: ["faultCodes"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes?.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="faultCodeForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          <Box className={classes?.maintenanceinputGroup}
          sx={{marginTop : "-1px !important", marginBottom: "10px !important"}}>
            <CInput
              name="faultCode"
              placeholder={t("faultCodePlaceholder", { ns: ["faultCodes"] })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors?.common?.white}
              datatestid={TestId?.name}
              label={`${t("FaultCode", { ns: ["faultCodes"] })}`}
              isRequired={true}
            />
            <CAutocomplete
              name="disciplineId"
              control={control}
              defaultValue={defaultValues?.disciplineId}
              datatestid={TestId?.disciplineId}
              label={`${t("Discipline", { ns: ["maintenanceTasks"] })}`}
              options={disciplineAttributes ?? []}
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
              form="faultCodeForm"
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
