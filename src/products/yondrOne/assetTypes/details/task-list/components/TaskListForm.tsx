import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import { useTaskListStyles } from "../TaskListStyles";
import TaskListFormHandler from "../handlers/TaskListFormHandler";
import { getMTDropdownValues } from "../providers/TaskListProvider";
import CInput from "../../../../../../components/formComponents/Input";
import Button from "../../../../../../components/formComponents/Button";
import DeleteConfirmationPopup from "../../../../../../components/popup/DeleteConfirmationPopup";
import { palette } from "../../../../../../theme/palette";
import CAutocomplete from "../../../../../../components/formComponents/AutoComplete";
import CheckBox from "../../../../../../components/formComponents/CheckBox";

const TaskListForm: React.FC<any> = ({ defaultValues, handleDrawerClose, updateList }: any) => {

  const { t } = useTranslation(["common", "maintenanceTasks"]);
  const appData = useSelector((store: any) => store.appState);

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
  } = TaskListFormHandler({ defaultValues, handleDrawerClose, updateList, });

  const classes = useTaskListStyles();
  const colors = palette();
  const [nameMax] = [50];

  const [attributes, setAttributes] = useState<any>({ vendorManagements: [], frequencies: [], riskMappings: [] });

  const getAttributes = async () => {
    const res = await getMTDropdownValues(appData?.defaultSite);
    setAttributes(res.data);
  }

  useEffect(() => {
    getAttributes();
  }, [defaultValues]);

  return (
    <Box className={classes.formrootBox}>
      <Box className={classes.formheaderBox}>
        {defaultValues.id === 0 ? (
          <Typography className={classes.typographylabel}>
            {t("AddMaintenanceTask", { ns: ["maintenanceTasks"] })}
          </Typography>
        ) : (
          <Typography className={classes.typographylabel}>
            {t("EditMaintenanceTask", { ns: ["maintenanceTasks"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes.formContainer}>
        {/* <form  id="TaskListForm"> */}
        <form onSubmit={handleSubmit(onSubmit)} id="TaskListForm">
          {/* <form onSubmit={onSubmit} id="TaskListForm"> */}
          <input
            type="hidden"
            {...register("assetTypeId")}
            name="id"
            value={defaultValues?.assetTypeId}
          />
          <Box className={classes.inputGroup}>
            <CInput
              name="name"
              placeholder={`${t("MaintenanceTask", {
                ns: ["maintenanceTasks"],
              })}`}
              control={control}
              formData={defaultValues?.name}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("MaintenanceTask", { ns: ["maintenanceTasks"] })}*`}
              maxLength={nameMax}
            />
          </Box>
          <Box className={classes.inputGroup}>
            <Box sx={{ marginLeft: 1, marginTop: 1 }}>
              <CheckBox
                name="statutoryCompliance"
                control={control}
                formData={defaultValues?.statutoryCompliance}
                errors={errors}
                labelPlacement="start"
                label={`${t("Statutory", { ns: ["maintenanceTasks"] })}*`}
              />
            </Box>
            <Box sx={{ marginLeft: 1, marginTop: 1 }}>
              <CheckBox
                name="inHouse"
                control={control}
                formData={defaultValues?.inHouse}
                errors={errors}
                labelPlacement="start"
                label={`${t("InHouse", { ns: ["maintenanceTasks"] })}*`}
              />
            </Box>

          </Box>
          <Box className={classes.inputGroup}>
            <CAutocomplete
              control={control}
              name="vendorId"
              label={`${t("Vendor", { ns: ["maintenanceTasks"] })}*`}
              options={attributes?.vendorManagements?.length > 0 ? attributes?.vendorManagements : []}
              defaultValue={defaultValues?.vendorId} />
          </Box>
          <Box className={classes.inputGroup}>
            <CAutocomplete
              {...register("frequencyId")}
              name="frequencyId"
              label={`${t("FrequencyUnit", { ns: ["maintenanceTasks"] })}*`}
              control={control}
              options={attributes?.frequencies?.length > 0 ? attributes?.frequencies : []}
              defaultValue={defaultValues?.frequencyId}
            />
            {/* TODO: check if frequency field is a dropdown or input */}
            <CInput
              name="frequency"
              placeholder={`${t("Frequency", {
                ns: ["maintenanceTasks"],
              })}`}
              control={control}
              formData={defaultValues?.frequency}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("Frequency", { ns: ["maintenanceTasks"] })}*`}
            />
          </Box>
          <Box className={classes.inputGroup}>
            <CAutocomplete
              name="riskMappingId"
              label={`${t("LevelOfRisk", { ns: ["maintenanceTasks"] })}*`}
              control={control}
              options={attributes?.riskMappings?.length > 0 ? attributes?.riskMappings : []}
              defaultValue={defaultValues?.riskMappingId}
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
              // onClick={onSubmit}
              // onClick={handleSubmit(onSubmit)}
              variant="contained"
              type="submit"
              form="TaskListForm"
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

export default TaskListForm;
