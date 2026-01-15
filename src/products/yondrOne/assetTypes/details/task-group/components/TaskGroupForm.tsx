import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import TaskGroupFormHandler from "../handlers/TaskGroupFormHandler";
import CInput from "../../../../../../components/formComponents/Input";
import { useTaskGroupStyles } from "../TaskGroupStyles";
import Button from "../../../../../../components/formComponents/Button";
import DeleteConfirmationPopup from "../../../../../../components/popup/DeleteConfirmationPopup";
import { palette } from "../../../../../../theme/palette";
import CAutocomplete from "../../../../../../components/formComponents/AutoComplete";

const TaskGroupForm: React.FC<any> = ({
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
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
  } = TaskGroupFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
  });
  const classes = useTaskGroupStyles();
  const { t } = useTranslation(["common", "TaskGroup"]);
  const colors = palette();

  return (
    <Box className={classes.formrootBox}>
      <Box className={classes.formheaderBox}>
        {defaultValues.id === 0 ? (
          <Typography className={classes.typographylabel}>
            {t("AddTaskGroup", { ns: ["TaskGroup"] })}
          </Typography>
        ) : (
          <Typography className={classes.typographylabel}>
            {t("EditTaskGroup", { ns: ["TaskGroup"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="TaskGroupForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            // value={defaultValues?.TaskGroupId}
          />
          <Box className={classes.inputGroup}>
            <CInput
              name="name"
              placeholder={`${t("MaintenanceGroupPlaceholder", {
                ns: ["TaskGroup"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("MaintenanceGroupName", { ns: ["TaskGroup"] })}*`}
              maxLength={100}
              disabled={false}
            />

            {/* <CInput
              name="GroupDescription"
              placeholder={`${t("LastNamePlaceholder", {
                ns: ["TaskGroup"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("GroupDescription", { ns: ["TaskGroup"] })}*`}
              maxLength={100}
              disabled={false}
            /> */}
            {/* <CInput
              name="assetType"
              placeholder={`${t("LastNamePlaceholder", {
                ns: ["TaskGroup"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("AssetType", { ns: ["TaskGroup"] })}*`}
              maxLength={100}
              disabled={false}
            /> */}
          </Box>

          {/* <Box className={classes.inputGroup}>
            <CInput
              name="taskNames"
              placeholder={`${t("MaintenanceTaskPlaceholder", {
                ns: ["TaskGroup"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("MaintenanceTask", { ns: ["TaskGroup"] })}*`}
              maxLength={15}
              disabled={false}
            />
          </Box> */}
          <Box className={classes.formbox}>
            <CAutocomplete
              {...register("TaskTypeID")}
              name="TaskTypeID"
              label={`${t("MaintenanceTask", { ns: ["TaskGroup"] })}*`}
              control={control}
              options={[
                { id: 1, name: "hi" },
                { id: 2, name: "he" },
              ]}
              // options={userOptions?.sites}
              defaultValue={defaultValues?.siteIds}
              multiple={true}
            />
          </Box>
          <Box className={classes.footerBox}>
            <Button
              variant="outlined"
              type="button"
              customStyle={{ marginRight: "8px" }}
              onClick={() => {
                isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
              }}
              label={t("cancel", { ns: ["common"] })}
            />
            <Button
              onClick={onSubmit}
              variant="contained"
              type="submit"
              form="TaskGroupForm"
              label={t("save", { ns: ["common"] })}
              disabled={!isValid || !isDirty}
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

export default TaskGroupForm;
