import { Box, Typography } from "@mui/material";
import FreezeDateFormHandler from "../handlers/FreezeDateFormHandler";
import { usefreezeDateStyle } from "../FreezeDateStyles";
import { useTranslation } from "react-i18next";
import CInput from "../../../../components/formComponents/Input";
import { palette } from "../../../../theme/palette";
import Button from "../../../../components/formComponents/Button";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import CDatePicker from "../../../../components/formComponents/DatePicker";
import { Watch } from "@mui/icons-material";
import dayjs from "dayjs";
import CDropzone from "../../../../components/formComponents/Dropzone";

const FreezeDateForm: React.FC<any> = ({
  handleDrawerClose,
  defaultValues,
  updateList,
  permissionDetails,
}: any) => {
  const {
    register,
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    isSubmitting,
    setWarningDialogOpen,
    onSubmit,
    handleSubmit,
    startDate,
    dateFormat,
    setValue,
    watch
  } = FreezeDateFormHandler({
    handleDrawerClose,
    defaultValues,
    updateList,
    permissionDetails,
    Watch
  });
  const { t } = useTranslation(["freezedates"]);
  const colors = palette();
  const classes = usefreezeDateStyle();
  const endDate = watch("endDate");
  
  return (
    <Box className={classes.freezeDateformcontainer}>
      <Box className={classes.freezeDateforminnercontainer}>
        {defaultValues?.id === 0 ? (
          <Typography
            sx={{ fontWeight: "bold" }}
            className="freezeDateformtypography">
            {t("addNewFreezeDate", { ns: ["freezedates"] })}
          </Typography>
        ) : (
          <Typography
            sx={{ fontWeight: "bold" }}
            className="freezeDateformtypography">
            {t("editFreezeDate", { ns: ["freezedates"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="freezeDateForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          <Box className={classes.inputGroup}
          sx = {{marginTop: "-1px !important"}}>
            <CInput
              name="name"
              placeholder={`${t("namePlaceholder", {
                ns: ["freezedates"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("name", { ns: ["freezedates"] })}`}
              isRequired = {true}
              maxLength={255}
              disabled={false}
            />

            <CInput
              name="clientReference"
              placeholder={`${t("clientReferencePlaceholder", {
                ns: ["freezedates"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("clientReference", { ns: ["freezedates"] })}`}
              isRequired = {true}
              maxLength={20}
            />
          </Box>

          <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
            <CDatePicker
              name="startDate"
              control={control}
              label={`${t("startDate", { ns: ["freezedates"] })}`}
               isRequired ={true}
              formData={defaultValues}
              disabled={false}
              errors={errors}
              format={dateFormat}
              backgroundColor={colors.common.white}
              minDate={dayjs()}
              maxDate={endDate ? dayjs(endDate) : undefined}
            />
            <CDatePicker
              name="endDate"
              control={control}
              label={`${t("endDate", { ns: ["freezedates"] })}`}
              isRequired = {true}
              formData={defaultValues}
              errors={errors}
              format={dateFormat}
              backgroundColor={colors.common.white}
              minDate={startDate ? dayjs(startDate) : dayjs()}
            />
          </Box>

          <Box component="div" className={classes.fileUpload} sx={{ marginTop: 2 }}>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              {t("attachment", { ns: ["freezedates"] })}
            </Typography>
            <CDropzone
              accept={{
                "application/pdf": [".pdf"]
              }}
              variant="default"
              setValue={setValue}
              currentFile={watch("file")}
              onDelete={() => setValue("file", null, { shouldDirty: true })}
              fileType="pdf"
            />
          </Box>

          <Box className={classes.freezeDateButtons}>
            <Button
              variant="outlined"
              type="button"
              customStyle={{ marginRight: "8px" }}
              onClick={() => {
                isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
              }}
              label={t("cancel", { ns: ["freezedates"] })}
            />
            <Button
              onClick={handleSubmit(onSubmit)}
              variant="contained"
              type="submit"
              form="freezeDateForm"
              label={t("save", { ns: ["freezedates"] })}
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

export default FreezeDateForm;