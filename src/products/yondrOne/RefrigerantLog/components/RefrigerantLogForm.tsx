import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import RefrigerantLogFormHandler from "../handlers/RefrigerantLogFormHandler";
import Button from "../../../../components/formComponents/Button";
import QAutoComplete from "../../../../components/formComponents/QDropdown";
import { TestId } from "../constants/RefrigerantLogConstants";

const RefrigerantLogForm: React.FC<any> = ({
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
    watchedInputValue,
    assetOptions,
    refrigerantTypeOptions,
    assetLoading,
    refrigerantTypeLoading,
    isSubmitting,
    assetSearchTerm,
    refrigerantTypeSearchTerm,
    setAssetSearchTerm,
    setRefrigerantTypeSearchTerm,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
    isEditMode,
  } = RefrigerantLogFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
  });

  const { t } = useTranslation(["common", "refrigerantlog"]);
  const colors = palette();

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <Box
        sx={{
          backgroundColor: colors.grey[1000],
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
        }}
      >
        <Typography sx={{ fontWeight: "bold" }}>
          {isEditMode 
            ? t("EditRefrigerantLog", { ns: ["refrigerantlog"] })
            : t("AddNewRefrigerantLog", { ns: ["refrigerantlog"] })
          }
        </Typography>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          padding: "20px",
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)} id="refrigerantLogForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />

          {/* Asset Name Dropdown */}
          <Box sx={{ marginBottom: 2 }}>
            <QAutoComplete
              options={assetOptions || []}
              backGroundColor={colors.common.white}
              noOptionsText={t("NoAssetsAvailable", { ns: ["refrigerantlog"] })}
              defaultValues={defaultValues}
              searchTerm={assetSearchTerm}
              setSearchTerm={setAssetSearchTerm}
              name="assetId"
              label={t("assetName", { ns: ["refrigerantlog"] })}
              isRequired={true}
              control={control}
              loading={assetLoading}
              datatestid={TestId.assetName}
              crossIcon={true}
              triggerApiOnChange={false}
              selectByName={false}
               onBlur={() => setAssetSearchTerm("")}
            />
          </Box>

          {/* Refrigerant Type Dropdown */}
          <Box sx={{ marginBottom: 2 }}>
            <QAutoComplete
              options={refrigerantTypeOptions || []}
              backGroundColor={colors.common.white}
              noOptionsText={t("NoRefrigerantType", { ns: ["refrigerantlog"] })}
              defaultValues={defaultValues}
              searchTerm={refrigerantTypeSearchTerm}
              setSearchTerm={setRefrigerantTypeSearchTerm}
              name="refrigerantTypeId"
              label={t("refrigerantType", { ns: ["refrigerantlog"] })}
              isRequired={true}
              control={control}
              loading={refrigerantTypeLoading}
              disabled={!watchedInputValue?.assetId}
              datatestid={TestId.refrigerantType}
              crossIcon={true}
              triggerApiOnChange={false}
              selectByName={false}
              onBlur={() => setRefrigerantTypeSearchTerm("")}
            />
          </Box>

          {/* Design Pressure High and Low - Side by Side */}
          <Box sx={{ display: "flex", gap: 2, marginBottom: 2 }}>
            <Box sx={{ flex: 1 }}>
              <CInput
                name="designPressureHigh"
                placeholder={t("designPressureHighPlaceholder", {
                  ns: ["refrigerantlog"],
                })}
                control={control}
                formData={defaultValues}
                errors={errors}
                backGroundColor={colors.common.white}
                label={t("designPressureHigh", { ns: ["refrigerantlog"] })}
                isRequired={true}
                datatestid={TestId.designPressureHigh}
                type="number"
                disabled={!watchedInputValue?.assetId}
              />
            </Box>

            <Box sx={{ flex: 1 }}>
              <CInput
                name="designPressureLow"
                placeholder={t("designPressureLowPlaceholder", {
                  ns: ["refrigerantlog"],
                })}
                control={control}
                formData={defaultValues}
                errors={errors}
                backGroundColor={colors.common.white}
                label={t("designPressureLow", { ns: ["refrigerantlog"] })}
                isRequired={true}
                datatestid={TestId.designPressureLow}
                type="number"
                disabled={!watchedInputValue?.assetId}
              />
            </Box>
          </Box>

          {/* Circuit 1 and Circuit 2 - Side by Side */}
          <Box sx={{ display: "flex", gap: 2, marginBottom: 2 }}>
            <Box sx={{ flex: 1 }}>
              <CInput
                name="circuit1"
                placeholder={t("circuit1Placeholder", { ns: ["refrigerantlog"] })}
                control={control}
                formData={defaultValues}
                errors={errors}
                backGroundColor={colors.common.white}
                label={t("circuit1", { ns: ["refrigerantlog"] })}
                isRequired={true}
                datatestid={TestId.circuit1}
                type="number"
                disabled={!watchedInputValue?.assetId}
              />
            </Box>

            <Box sx={{ flex: 1 }}>
              <CInput
                name="circuit2"
                placeholder={t("circuit2Placeholder", { ns: ["refrigerantlog"] })}
                control={control}
                formData={defaultValues}
                errors={errors}
                backGroundColor={colors.common.white}
                label={t("circuit2", { ns: ["refrigerantlog"] })}
                isRequired={false}
                datatestid={TestId.circuit2}
                type="number"
                disabled={!watchedInputValue?.assetId}
              />
            </Box>
          </Box>

          {/* Charge Total (Auto-calculated) */}
          <Box sx={{ marginBottom: 2 }}>
            <CInput
              name="chargeTotal"
              placeholder={t("chargeTotalPlaceholder", {
                ns: ["refrigerantlog"],
              })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.grey[200]}
              label={t("chargeTotal", { ns: ["refrigerantlog"] })}
              isRequired={true}
              datatestid={TestId.chargeTotal}
              type="number"
              disabled={true}
            />
          </Box>
        </form>
      </Box>

      {/* Footer with buttons */}
      <Box
        sx={{
          bottom: 0,
          left: 0,
          right: 0,
          padding: "16px",
          backgroundColor: colors.grey[100],
          display: "flex",
          justifyContent: "flex-end",
          borderTop: "1px solid " + colors.grey[300],
        }}
      >
        <Button
          variant="outlined"
          type="button"
          customStyle={{ marginRight: "8px" }}
          onClick={() => {
            isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
          }}
          label={t("cancel", { ns: ["common"] })}
          data-testId={TestId.cancelbtn}
        />
        <Button
          onClick={handleSubmit(onSubmit)} 
          variant="contained"
          type="submit"
          form="refrigerantLogForm"
          label={t("save", { ns: ["common"] })}
          disabled={!isValid || !isDirty || isSubmitting}
          data-testId={TestId.savebtn}
        />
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

export default RefrigerantLogForm;