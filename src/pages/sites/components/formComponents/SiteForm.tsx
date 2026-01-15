import React from "react";
import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import Button from "../../../../components/formComponents/Button";
import CInput from "../../../../components/formComponents/Input";
import CTextArea from "../../../../components/formComponents/TextArea";
import { ISiteProps } from "../../modal/SitesInterface";
import SiteFormHandler from "../../handler/formHandlers/SiteFormHandler";
import CDropdown from "../../../../components/formComponents/Dropdown";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import { isGlobal } from "../../../../core/constants/AppConstants";
import { TestId } from "../../constants/SitesConstants";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";
import { useThemeContext } from "../../../../theme/ThemeProvider";

const SiteForm: React.FC<ISiteProps> = ({
  formData,
  handleCancelNew,
  onSubmitSuccess,
  currency,
  SiteStatus,
}) => {
  const {
    onSubmit,
    register,
    // isDeleting,
    dialogCancelContent,
    handleCancelDialog,
    handleCancelClick,
    openDialog,
    handleDialogClose,
    handleSubmit,
    errors,
    control,
    //isSaveButtonEnabled,
    isValid,
    isDirty,
  } = SiteFormHandler({
    handleCancelNew,
    onSubmitSuccess,
    formData,
    currency,
    SiteStatus,
  });
  const { t } = useTranslation(["common", "sites"]);
  const colors = palette();
  const { mode } = useThemeContext();
  const currentTheme = colors.Formheader[mode] || colors.Formheader.default;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box
        sx={{
          backgroundColor: currentTheme.background,
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
        }}
      >
        <Typography sx={{ fontWeight: "600", color: currentTheme.text }}>
          {formData?.siteId === 0
            ? t("addNewSite", { ns: ["sites"] })
            : t("editSite", { ns: ["sites"] })}
        </Typography>
      </Box>
      <Box
        sx={{
          padding: "30px 20px 12px 20px",
          overflowY: "auto",
          flex: 1,
          paddingBottom: "80px",
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)} id="siteForm">
          <input
            type="hidden"
            {...register("siteId")}
            name="siteId"
            value={formData?.siteId}
          />
          <Box sx={{ marginBottom: 2 }}>
            <CInput
              name="name"
              control={control}
              formData={formData}
              errors={errors}
              label={t("siteName", { ns: ["sites"] }) }
              isRequired={true}
              placeholder={t("enterSiteName", { ns: ["sites"] })}
              maxLength={10}
              datatestid={TestId.name}
              backGroundColor={colors.common.white}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginBottom: 2 }}>
            <CInput
              name="city"
              control={control}
              formData={formData}
              errors={errors}
              label={t("city", { ns: ["sites"] })}
              placeholder={t("enterCity", { ns: ["sites"] })}
              maxLength={isGlobal ? 25 : 200}
              datatestid={TestId.city}
              backGroundColor={colors.common.white}
            />
            <CAutocomplete
              name="currencyId"
              label={t("currency", { ns: ["sites"] })}
              isRequired={true}
              control={control}
              options={currency}
              defaultValue={formData?.currencyId}
              multiple={false}
            />
          </Box>
          {isGlobal && (
            <>
              <Box sx={{ display: "flex", gap: 2, marginBottom: 2 }}>
                <CInput
                  name="siteURL"
                  control={control}
                  formData={formData}
                  errors={errors}
                  label={t("Site URL", { ns: ["sites"] }) + "*"}
                  placeholder={t("siteUrlPlaceholder", { ns: ["sites"] })}
                  maxLength={250}
                  datatestid={TestId.siteURL}
                  backGroundColor={colors.common.white}
                />

                <CDropdown
                  errorMessage={`${t("NoDataFound", { ns: ["sites"] })}`}
                  name="siteStatus"
                  control={control}
                  isMultiple={false}
                  formData={formData?.siteStatusId}
                  errors={errors}
                  options={SiteStatus}
                  label={t("Site status", { ns: ["sites"] })}
                  datatestid={TestId.siteStatus}
                  backGroundColor={colors.common.white}
                />
              </Box>

              <Box sx={{ display: "flex", gap: 2, marginBottom: 2 }}>
                <CInput
                  name="latitude"
                  control={control}
                  formData={formData}
                  errors={errors}
                  label={t("Latitude", { ns: ["sites"] }) + "*"}
                  placeholder={t("latitudePlaceholder", { ns: ["sites"] })}
                  maxLength={200}
                  datatestid={TestId.latitude}
                  backGroundColor={colors.common.white}
                />
                <CInput
                  name="longitude"
                  control={control}
                  formData={formData}
                  errors={errors}
                  label={t("Longitude", { ns: ["sites"] }) + "*"}
                  placeholder={t("longitudePlaceholder", { ns: ["sites"] })}
                  maxLength={200}
                  datatestid={TestId.longitude}
                  backGroundColor={colors.common.white}
                />
              </Box>
            </>
          )}
          <Box>
            <CTextArea
              name="description"
              control={control}
              formData={formData}
              errors={errors}
              label={t("description", { ns: ["sites"] })}
              placeholder={t("enterDescription", { ns: ["sites"] })}
              maxLength={500}
              rows={3}
              datatestid={TestId.description}
              backGroundColor={colors.common.white}
            />
          </Box>
        </form>
        <DeleteConfirmationPopup
          open={openDialog}
          dialogCancelContent={dialogCancelContent}
          handleCancel={handleCancelDialog}
          handleClose={handleDialogClose}
          warning={true}
        />
      </Box>
      <Box
        sx={{
          position: "sticky",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "16px",
          backgroundColor: colors.grey[100],
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <Button
          variant="outlined"
          type="button"
          customStyle={{ marginRight: "8px" }}
          onClick={handleCancelClick}
          datatestid={TestId.cancelbtn}
          label={t("cancel", { ns: ["common"] })}
        />
        <Button
          variant="contained"
          type="submit"
          datatestid={TestId.savebtn}
          form="siteForm"
          label={t("save", { ns: ["common"] })}
          disabled={!isValid || !isDirty}
        />
      </Box>
    </Box>
  );
};

export default SiteForm;
