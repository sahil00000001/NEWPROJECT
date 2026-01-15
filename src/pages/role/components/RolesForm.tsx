import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import CInput from "../../../components/formComponents/Input";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import Button from "../../../components/formComponents/Button";
import { Controller } from "react-hook-form";
import TransferList from "../../../components/formComponents/TransferList";
import RolesFormHandler from "../handlers/RolesFormHandler";
import { useRolesStyles } from "../RolesStyles";
import "./Roles.scss";
import { TestId } from "../constants/FormConstants";
import CTextArea from "../../../components/formComponents/TextArea";
import { useThemeContext } from "../../../theme/ThemeProvider";

const RoleForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  permissionDetails,
}: any) => {
  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    permissionAssignedUnassignedItems,
    isSubmitting,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
  } = RolesFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    permissionDetails,
  });
  const { t } = useTranslation(["common", "roles", "home"]);
  const colors = palette();
  const classes = useRolesStyles();
  const { mode } = useThemeContext();
  const currentTheme = colors.Formheader[mode] || colors.Formheader.default;
  return (
    <Box className={classes.roleformcontainer}>
      <Box
        sx={{
          backgroundColor: currentTheme.background,
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
        }}
      >
        {defaultValues.roleId === 0 ? (
          <Typography
            className="roleformtypography"
            sx={{ color: currentTheme.text }}
          >
            {t("addNewRole", { ns: ["roles"] })}
          </Typography>
        ) : (
          <Typography
            className="roleformtypography"
            sx={{ color: currentTheme.text }}
          >
            {t("editRole", { ns: ["roles"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="roleForm">
          <input
            type="hidden"
            {...register("roleId")}
            name="roleId"
            value={defaultValues?.roleId}
          />
          <Box className={classes.roleinputGroup}>
            <CInput
              name="roleName"
              placeholder={`${t("roleNamePlaceholder", {
                ns: ["roles"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              datatestid={TestId.roleName}
              label={`${t("roleName", { ns: ["roles"] })}`}
              isRequired={true}
              maxLength={50}
            />
          </Box>

          <Box sx={{ display: "flex", gap: 2, marginBottom: 5, marginTop: 2 }}>
            <CTextArea
              name="description"
              placeholder={`${t("DescriptionPlaceholder", {
                ns: ["roles"],
              })}`}
              control={control}
              formData={defaultValues}
              rows={2}
              errors={errors}
              backGroundColor={colors.common.white}
              datatestid={TestId.description}
              label={`${t("description", { ns: ["roles"] })}`}
              maxLength={200}
            />
          </Box>
          <Box data-testid={TestId.permissionsIds}>
            <Controller
              name="permissionsIds"
              control={control}
              render={({ field }) => {
                return (
                  <TransferList
                    leftItems={permissionAssignedUnassignedItems?.assignedItems}
                    rightItems={
                      permissionAssignedUnassignedItems?.unassignedItems
                    }
                    fieldName="permissionsIds"
                    value={field?.value}
                    onChange={(_fieldName, selectedItems) =>
                      field.onChange(selectedItems)
                    }
                    leftItemsLabel={`${t("assigned", { ns: ["roles"] })}*`}
                    rightItemsLabel={t("unAssigned", {
                      ns: ["roles"],
                    })}
                    collapseLabel={t("permissions", { ns: ["roles"] })}
                    error={errors.permissionsIds?.message}
                  />
                );
              }}
            />
          </Box>
          <Box className={classes.roleformactionButtons}>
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
              form="roleForm"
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

export default RoleForm;
