import { Box, InputLabel, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import CInput from "../../../components/formComponents/Input";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import Button from "../../../components/formComponents/Button";
import UserFormHandler from "../handlers/UsersFormHandler";
import CDropzone from "../../../components/formComponents/Dropzone";
import CAutocomplete from "../../../components/formComponents/AutoComplete";
import WorkflowPermissions from "./WorkflowPermissions";
import { useUserStyles } from "../UserStyles";
import { isGlobal } from "../../../core/constants/AppConstants";
import { TestId } from "../constants/FormConstants";
import { useThemeContext } from "../../../theme/ThemeProvider";

const UsersForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  assetDetails,
  assetType,
  userOptions,
}: any) => {
  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    primarySiteOptions,
    workflowDataList,
    userEmail,
    hasWorkflowPermission,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
    handleWorkflow,
    setValue,
  } = UserFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    assetDetails,
    assetType,
    userOptions,
  });
  const classes = useUserStyles();
  const { t } = useTranslation(["common", "users"]);
  const colors = palette();
  const { mode } = useThemeContext();
  const currentTheme = colors.Formheader[mode] || colors.Formheader.default;
  const chipLimitValue = 4;

  return (
    <Box className={classes.formrootBox}>
      <Box
        sx={{
          backgroundColor: currentTheme.background,
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
        }}
      >
        {defaultValues.userId === 0 ? (
          <Typography
            className={classes.typographylabel}
            sx={{ color: currentTheme.text }}
          >
            {t("addNewUser", { ns: ["users"] })}
          </Typography>
        ) : (
          <Typography
            className={classes.typographylabel}
            sx={{ color: currentTheme.text }}
          >
            {t("EditUser", { ns: ["users"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="userForm">
          <input
            type="hidden"
            {...register("userId")}
            name="userId"
            value={defaultValues?.userId}
          />
          <Box component="div" className={classes.fileUpload}>
            <CDropzone
              accept={{
                "image/*": [".jpg", ".jpeg", ".png"],
              }}
              variant="img"
            />
          </Box>
          <Box className={classes.inputGroup}>
            <CInput
              name="firstName"
              placeholder={`${t("FirstNamePlaceholder", {
                ns: ["users"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("firstName", { ns: ["users"] })}`}
              isRequired={true}
              maxLength={100}
              disabled={false}
              datatestid={TestId.firstnameInput}
            />

            <CInput
              name="lastName"
              placeholder={`${t("LastNamePlaceholder", {
                ns: ["users"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("lastName", { ns: ["users"] })}`}
              maxLength={100}
              disabled={false}
              datatestid={TestId.lastnameInput}
            />
          </Box>

          <Box className={classes.inputGroup}>
            <CInput
              name="phoneNumber"
              placeholder={`${t("PhonePlaceholder", {
                ns: ["users"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("phoneNumber", { ns: ["users"] })}`}
              maxLength={15}
              disabled={false}
              datatestid={TestId.phonenoInput}
            />

            <CInput
              name="email"
              control={control}
              placeholder={`${t("EmailPlaceholder", {
                ns: ["users"],
              })}`}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              // disabled={defaultValues?.userId !== 0}
              label={`${t("email", { ns: ["users"] })}`}
              isRequired={true}
              maxLength={100}
              datatestid={TestId.emailInput}
            />
          </Box>
          <Box className={classes.inputGroup}>
            <CAutocomplete
              {...register("roleId")}
              name="roleId"
              label={`${t("role", { ns: ["users"] })}`}
              isRequired={true}
              control={control}
              options={userOptions?.applicationRoles}
              defaultValue={defaultValues?.roleId}
              multiple={false}
              datatestid={TestId.roleInput}
              disabled={
                defaultValues?.userId !== 0 &&
                defaultValues?.email === userEmail
              }
            />
          </Box>
          <Box className={classes.formbox}>
            <CAutocomplete
              {...register("siteIds")}
              name="siteIds"
              label={`${t("SelectSites", { ns: ["users"] })}`}
              isRequired={true}
              control={control}
              options={userOptions?.sites}
              defaultValue={defaultValues?.siteIds}
              multiple={true}
              datatestid={TestId.siteInput}
              chipLimit={chipLimitValue}
            />
          </Box>

          {!isGlobal && (
            <Box className={classes.inputGroupsiteid}>
              <CAutocomplete
                {...register("primarySiteId")}
                name="primarySiteId"
                label={`${t("PrimarySite", { ns: ["users"] })}`}
                isRequired={true}
                control={control}
                options={primarySiteOptions}
                defaultValue={defaultValues?.primarySiteId}
                datatestid={TestId.primarysiteInput}
                multiple={false}
              />
            </Box>
          )}
          {hasWorkflowPermission &&
            import.meta.env.VITE_APP_NAME === "YondrOne" && (
              <Box
                className={classes.workflowPermissions}
                data-testid={TestId.workFlowRoleIds}
              >
                <InputLabel
                  sx={{
                    color: colors.common.black,
                    fontWeight: "500",
                    fontSize: "14px",
                    marginBottom: "15px",
                  }}
                  className={classes.workflowlabel}
                >
                  {`${t("WorkflowPermissions", {
                    ns: ["users"],
                  })} :`}
                </InputLabel>

                <WorkflowPermissions
                  sites={primarySiteOptions}
                  workFlowRoleList={userOptions?.workflowRoles}
                  defaultValue={defaultValues?.workFlowRoleIds}
                  defaultWorkFlowList={workflowDataList}
                  handleWorkflow={handleWorkflow}
                  setValue={setValue}
                />
              </Box>
            )}
          <Box className={classes.footerBox}>
            <Button
              variant="outlined"
              type="button"
              customStyle={{ marginRight: "8px" }}
              onClick={() => {
                isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
              }}
              label={t("cancel", { ns: ["common"] })}
              data-testid={TestId.cancelbtn}
            />
            <Button
              onClick={onSubmit}
              variant="contained"
              type="submit"
              form="userForm"
              label={t("save", { ns: ["common"] })}
              data-testid={TestId.savebtn}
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

export default UsersForm;
