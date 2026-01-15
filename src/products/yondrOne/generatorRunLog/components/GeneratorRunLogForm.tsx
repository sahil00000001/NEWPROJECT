import { Box, Typography } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import GeneratorRunLogFormHandler from "../handlers/GeneratorRunLogFormHandler";
import Button from "../../../../components/formComponents/Button";
import QAutoComplete from "../../../../components/formComponents/QDropdown";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";
import { useGeneratorRunLogStyles } from "../GeneratorRunLogStyle";
import { TestId } from "../constants/GeneratorRunLogConstants";
import React from "react";
import CDateTimePicker from "../../../../components/formComponents/CDateTimePicker";

const GeneratorRunLogForm: React.FC<any> = ({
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
    generatorOptions,
    userOptions,
    reasonForRunOptions,
    userSearchTerm,
    reasonSearchTerm,
    userLoading,
    reasonLoading,
    temperature,
    unit,
    isMultipleGenerators,
    isOtherSelected,
    setUserSearchTerm,
    setReasonSearchTerm,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
    isSubmitting,
  } = GeneratorRunLogFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
  });

  const { t } = useTranslation(["common", "generatorRunLog"]);
  const colors = palette();
  const classes = useGeneratorRunLogStyles();

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box className={classes.formrootBox}>
        <Box
          sx={{
            backgroundColor: colors.grey[1000],
            padding: "23px 20px 20px 20px",
            borderBottom: "1px solid " + colors.grey[300],
          }}
        >
          {defaultValues.id === 0 ? (
            <Typography sx={{ fontWeight: "bold" }}>
              {t("addNewGeneratorRunLog", { ns: ["generatorRunLog"] })}
            </Typography>
          ) : (
            <Typography sx={{ fontWeight: "bold" }}>
              {t("editGeneratorRunLog", { ns: ["generatorRunLog"] })}
            </Typography>
          )}
        </Box>

        <Box className={classes.formContainer}>
          <form onSubmit={handleSubmit(onSubmit)} id="generatorRunLogForm">
            <input type="hidden" {...register("id")} name="id" />

            <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
              <CAutocomplete
                options={generatorOptions || []}
                control={control}
                name="generatorId"
                label={t("generatorName", { ns: ["generatorRunLog"] })}
                isRequired={true}
                datatestid={TestId.generatorName}
                disabled={defaultValues.id !== 0}
                multiple={defaultValues.id === 0}
                clearable={true}
                chipLimit={4}
                chipTextLimit={15}
                placeholder={t("selectGenerators", { ns: ["generatorRunLog"] })}
                customSX={{
                  "& .MuiInputBase-root": {
                    backgroundColor: colors.common.white,
                    borderRadius: "10px",
                  },
                }}
              />
            </Box>

            <Box sx={{ display: "flex", gap: 2, marginTop: 2 }}>
              <QAutoComplete
                options={reasonForRunOptions || []}
                backGroundColor={colors.common.white}
                noOptionsText={t("noReasonsFound", {
                  ns: ["generatorRunLog"],
                })}
                defaultValues={defaultValues}
                setSearchTerm={setReasonSearchTerm}
                searchTerm={reasonSearchTerm}
                name="reasonForRun"
                label={t("reasonForRun", { ns: ["generatorRunLog"] })}
                placeholder={t("selectReason", { ns: ["generatorRunLog"] })}
                isRequired={true}
                control={control}
                loading={reasonLoading}
                datatestid={TestId.reasonForRun}
                crossIcon={true}
                selectByName={false}
                triggerApiOnChange={false}
                disabled={defaultValues.id !== 0}
                onBlur={() => setReasonSearchTerm("")}
              />

              {isOtherSelected && (
                <CInput
                  name="reasonForRunOther"
                  placeholder={t("specifyOtherReason", {
                    ns: ["generatorRunLog"],
                  })}
                  control={control}
                  formData={defaultValues}
                  errors={errors}
                  disabled={defaultValues.id !== 0}
                  backGroundColor={colors.common.white}
                  label={t("otherReason", { ns: ["generatorRunLog"] })}
                  isRequired={true}
                  datatestid={TestId.reasonForRunOther}
                  type="text"
                  maxLength={100}
                />
              )}

              {!isOtherSelected && (
                <CInput
                  name="boostPressure"
                  placeholder={t("boostPressurePlaceholder", {
                    ns: ["generatorRunLog"],
                  })}
                  control={control}
                  formData={defaultValues}
                  errors={errors}
                  backGroundColor={colors.common.white}
                  label={`${t("boostPressure", {
                    ns: ["generatorRunLog"],
                  })} (PSI)`}
                  isRequired={!isMultipleGenerators}
                  datatestid={TestId.boostPressure}
                  type="number"
                />
              )}
            </Box>

            {isOtherSelected && (
              <Box sx={{ display: "flex", gap: 2, marginTop: 2 }}>
                <CInput
                  name="boostPressure"
                  placeholder={t("boostPressurePlaceholder", {
                    ns: ["generatorRunLog"],
                  })}
                  control={control}
                  formData={defaultValues}
                  errors={errors}
                  backGroundColor={colors.common.white}
                  label={`${t("boostPressure", {
                    ns: ["generatorRunLog"],
                  })} (PSI)`}
                  isRequired={!isMultipleGenerators}
                  datatestid={TestId.boostPressure}
                  type="number"
                />
              </Box>
            )}

            <Box sx={{ display: "flex", gap: 2, marginTop: 2 }}>
              <CDateTimePicker
                name="runStartDateTime"
                control={control}
                label={t("runStartDateTime", { ns: ["generatorRunLog"] })}
                formData={defaultValues}
                errors={errors}
                isRequired={true}
              />

              <CDateTimePicker
                name="runEndDateTime"
                control={control}
                label={t("runEndDateTime", { ns: ["generatorRunLog"] })}
                formData={defaultValues}
                errors={errors}
                isRequired={true}
              />
            </Box>

            <Box sx={{ display: "flex", gap: 2, marginTop: 2 }}>
              <CInput
                name="exhaustTemperature"
                placeholder={t("exhaustTemperaturePlaceholder", {
                  ns: ["generatorRunLog"],
                })}
                control={control}
                formData={defaultValues}
                errors={errors}
                backGroundColor={colors.common.white}
                label={`${t("exhaustTemperature", {
                  ns: ["generatorRunLog"],
                })} (${temperature})`}
                isRequired={!isMultipleGenerators}
                datatestid={TestId.exhaustTemperature}
                type="number"
              />

              <CInput
                name="load"
                placeholder={t("loadkwPlaceholder", {
                  ns: ["generatorRunLog"],
                })}
                control={control}
                formData={defaultValues}
                errors={errors}
                backGroundColor={colors.common.white}
                label={t("loadkw", { ns: ["generatorRunLog"] })}
                isRequired={!isMultipleGenerators}
                datatestid={TestId.load}
                type="number"
              />
            </Box>

            <Box sx={{ display: "flex", gap: 2, marginTop: 2 }}>
              <CInput
                name="fuelLevelAtStart"
                placeholder={t("fuelLevelAtStartPlaceholder", {
                  ns: ["generatorRunLog"],
                })}
                control={control}
                formData={defaultValues}
                errors={errors}
                backGroundColor={colors.common.white}
                label={`${t("fuelLevelAtStart", {
                  ns: ["generatorRunLog"],
                })} (${unit})`}
                isRequired={!isMultipleGenerators}
                datatestid={TestId.fuelLevelAtStart}
                type="number"
              />

              <CInput
                name="fuelLevelAtEnd"
                placeholder={t("fuelLevelAtEndPlaceholder", {
                  ns: ["generatorRunLog"],
                })}
                control={control}
                formData={defaultValues}
                errors={errors}
                backGroundColor={colors.common.white}
                label={`${t("fuelLevelAtEnd", {
                  ns: ["generatorRunLog"],
                })} (${unit})`}
                isRequired={!isMultipleGenerators}
                datatestid={TestId.fuelLevelAtEnd}
                type="number"
              />
            </Box>

            {/* Recorded By & Reading Date/Time */}
            <Box sx={{ display: "flex", gap: 2, marginTop: 2 }}>
              <QAutoComplete
                options={userOptions || []}
                backGroundColor={colors.common.white}
                noOptionsText={t("noUsersFound", {
                  ns: ["generatorRunLog"],
                })}
                defaultValues={defaultValues}
                searchTerm={userSearchTerm}
                setSearchTerm={setUserSearchTerm}
                name="recordedBy"
                label={t("recordedBy", { ns: ["generatorRunLog"] })}
                placeholder={t("selectRecordedBy", { ns: ["generatorRunLog"] })}
                isRequired={true}
                control={control}
                loading={userLoading}
                datatestid={TestId.recordedBy}
                crossIcon={true}
                triggerApiOnChange={false}
                selectByName={false}
                disabled={defaultValues.id !== 0}
                onBlur={() => setUserSearchTerm("")}
              />

              <CDateTimePicker
                name="readingDateTime"
                control={control}
                label={t("readingDateTime", { ns: ["generatorRunLog"] })}
                formData={defaultValues}
                errors={errors}
                isRequired={true}
              />
            </Box>
          </form>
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
            data-testId={TestId.cancelBtn}
          />
          <Button
            onClick={handleSubmit(onSubmit)}
            variant="contained"
            type="button"
            label={t("save", { ns: ["common"] })}
            disabled={!isValid || !isDirty || isSubmitting}
            data-testId={TestId.saveBtn}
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
    </LocalizationProvider>
  );
};

export default GeneratorRunLogForm;
