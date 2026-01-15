import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useFloorPlanStyles } from "../FloorPlanStyles";
import "./../FloorPlan.scss";
import FloorPlanFormHandlers from "../handlers/FloorPlanFormHandlers";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import { TestId } from "../constants/FloorPlanConstants";
import Button from "../../../../components/formComponents/Button";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";

const FloorPlanForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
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
  } = FloorPlanFormHandlers({
    defaultValues,
    handleDrawerClose,
    updateList,
  });

  const { t } = useTranslation(["common", "floorPlan"]);
  const colors = palette();
  const classes = useFloorPlanStyles();

  return (
    <Box className={classes.floorplanformcontainer}>
      <Box className={classes.floorplanforminnercontainer}>
        {defaultValues.id === 0 ? (
          <Typography className="floorplanformtypography">
            {t("addNewFloorPlan", { ns: ["floorPlan"] })}
          </Typography>
        ) : (
          <Typography className="floorplanformtypography">
            {t("editFloorPlan", { ns: ["floorPlan"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="floorplanForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          <Box className={classes.floorplaninputGroup}>
            <CInput
              name="name"
              placeholder={t("namePlaceholder", { ns: ["floorPlan"] })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              datatestid={TestId.name}
              label={`${t("name", { ns: ["floorPlan"] })}`}
              isRequired = {true}
              maxLength={50}
            />
          </Box>
          <Box className={classes.floorplaninputGroup}
          sx = {{marginTop: "10px !important"}}>
            <CInput
              name="description"
              placeholder={t("descriptionPlaceholder", { ns: ["floorPlan"] })}
              control={control}
              formData={defaultValues}
              rows={4}
              errors={errors} 
              backGroundColor={colors.common.white}
              datatestid={TestId.description}
              label={t("description", { ns: ["floorPlan"] })}
              maxLength={100}
            />
          </Box>
          <Box className={classes.floorplanformactionButtons}>
            <Button
              variant="outlined"
              type="button"
              customStyle={{ marginRight: "8px" }}
              data-testid={TestId.cancelbtn}
              onClick={() => {
                isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
              }}
              label={t("cancel", { ns: ["common"] })}
            />
            <Button
              onClick={onSubmit}
              variant="contained"
              type="submit"
              form="floorplanForm"
              data-testid={TestId.savebtn}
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

export default FloorPlanForm;
