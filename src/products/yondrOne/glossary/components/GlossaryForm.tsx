import React from "react";
import { Controller } from "react-hook-form";
import { TextField, Button, Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { GlossaryFormProps } from "../modal/GlossaryInterface";
import { GlossaryFormHandler } from "../handlers/GlossaryFormHandler";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import { useGlossaryStyles } from "../GlossaryStyles";
import { palette } from "../../../../theme/palette";
import { TestId } from "../constants/GlossaryConstant";

const GlossaryForm: React.FC<GlossaryFormProps> = (props) => {
  const { t } = useTranslation(["common", "roles"]);
  const {
    control,
    handleSubmit,
    errors,
    isFormValid,
    isDialogOpen,
    handleCancelClick,
    handleDialogConfirm,
    handleDialogCancel,
    dialogContent,
    onSubmit,
  } = GlossaryFormHandler(props);
  const classes = useGlossaryStyles();
  const colors = palette();

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className={classes.formContainer}>
        <Box className={classes.boxContainer} sx={{ minHeight: '70px', display: 'flex', alignItems: 'center' }}>
          <Typography variant="h6" className={classes.typography}>
            {props.formData?.id
              ? t("editGlossary", { ns: ["common", "glossary"] })
              : t("createGlossary", { ns: ["common", "glossary"] })}
          </Typography>
        </Box>
        <Box className={classes.box}>
          <Controller
            name="id"
            control={control}
            render={({ field }) => <input type="hidden" {...field} />}
          />
          <Controller
            name="termName"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={
                  <>
                    {t("termName", { ns: ["common", "glossary"] })}
                    <span style={{ color: 'red' }}>*</span>
                  </>
                }
                error={!!errors.termName}
                fullWidth
                helperText={errors.termName?.message}
                data-testId={TestId.termName}
                className={classes.glossaryTextField}
                inputProps={{ maxLength: 100 }}
                InputProps={{
                  style: { color: colors.common.black, borderRadius: "10px" },
                  sx: {
                    "&:hover:not(.Mui-disabled):before": {
                      borderColor: colors.common.black,
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                    },
                  },
                }}
                InputLabelProps={{
                  sx: {
                    "&.Mui-focused": { color: colors.grey[600] },
                  },
                }}
                sx={{marginTop: 1.5}}
              />
            )}
          />
          <Controller
            name="definition"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={
                  <>
                    {t("definition", { ns: ["common", "glossary"] })}
                    <span style={{ color: 'red' }}>*</span>
                  </>
                }
                error={!!errors.definition}
                fullWidth
                multiline
                rows={5}
                helperText={errors.definition?.message}
                data-testId={TestId.definition}
                className={classes.glossaryTextField}
                inputProps={{ maxLength: 4000 }} // Correct way to add maxLength
                InputProps={{
                  style: { color: colors.common.black, borderRadius: "10px" },
                  sx: {
                    "&:hover:not(.Mui-disabled):before": {
                      borderColor: colors.common.black,
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                    },
                  },
                }}
                InputLabelProps={{
                  sx: {
                    "&.Mui-focused": { color: colors.grey[600] },
                  },
                }}
                sx = {{marginTop: 1.5}}
              />
            )}

          />
        </Box>
        <Box className={classes.footerBox}>
          <Button
            variant="outlined"
            type="button"
            onClick={handleCancelClick}
            className="cancelbtn"
            data-testId={TestId.cancelbtn}
          >
            {t("cancel", { ns: ["common", "glossary"] })}
          </Button>
          <Button
            variant="contained"
            type="submit"
            disabled={!isFormValid}
            className="saveBtn"
            data-testId={TestId.savebtn}
          >
            {t("save", { ns: ["common", "glossary"] })}
          </Button>
        </Box>
      </form>
      <DeleteConfirmationPopup
        open={isDialogOpen}
        dialogCancelContent={dialogContent}
        handleCancel={handleDialogCancel}
        handleClose={handleDialogConfirm}
        warning={true}
      />
    </>
  );
};

export default GlossaryForm;
