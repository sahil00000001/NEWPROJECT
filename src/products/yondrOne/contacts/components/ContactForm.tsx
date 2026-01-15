import React from "react";
import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import Button from "../../../../components/formComponents/Button";
import CInput from "../../../../components/formComponents/Input";
import CTextArea from "../../../../components/formComponents/TextArea";
import { IProps } from "../modal/ContactsInterface";
import ContactFormHandler from "../handlers/ContactFormHandler";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import { usecontactStyles } from "../contactStyles";
import { TestId } from "../constants/ContactsConstant";

const ContactForm: React.FC<IProps> = ({
  formData,
  handleCancelNew,
  onSubmitSuccess,
}) => {
  const {
    onSubmit,
    register,
    isDeleting,
    dialogCancelContent,
    handleCancelDialog,
    handleCancelClick,
    openDialog,
    handleDialogClose,
    handleSubmit,
    errors,
    control,
    isSaveButtonEnabled,
  } = ContactFormHandler({
    handleCancelNew,
    onSubmitSuccess,
    formData,

  });
  const { t } = useTranslation(["common", "contacts"]);
  const classes = usecontactStyles();

  return (
    <Box className={classes.contactformContainer}>
      <Box className={classes.contactforminnerContainer}>
        <Typography className={classes.contactformtitle} >
          {formData?.id === 0
            ? t("addNewContact", { ns: ["contacts"] })
            : t("editContact", { ns: ["contacts"] })}
        </Typography>
      </Box>
      <Box className={classes.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="contactForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={formData?.id}
          />
          <Box
            className={classes.contactinputbox1}>
            <CInput
              name="firstName"
              control={control}
              formData={formData}
              errors={errors}
              label={t("firstName", { ns: ["contacts"] })}
              placeholder={t("enterFirstName", { ns: ["contacts"] })}
              maxLength={100}
              datatestid={TestId.firstName}
            />
            <CInput
              name="lastName"
              control={control}
              formData={formData}
              errors={errors}
              label={t("lastName", { ns: ["contacts"] })}
              placeholder={t("enterLastName", { ns: ["contacts"] })}
              maxLength={100}
              datatestid={TestId.lastName}
            />
          </Box>
          <Box>
            <CInput
              name="email"
              control={control}
              formData={formData}
              errors={errors}
              label={t("email", { ns: ["contacts"] })}
              isRequired = {true}
              placeholder={t("enterEmail", { ns: ["contacts"] })}
              maxLength={200}
              datatestid={TestId.email}
            />
          </Box>
          <Box
            className={classes.contactinputbox2}>
            <CInput
              name="company"
              control={control}
              formData={formData}
              errors={errors}
              label={t("company", { ns: ["contacts"] })}
              placeholder={t("enterCompany", { ns: ["contacts"] })}
              maxLength={100}
              datatestid={TestId.company}
            />
            <CInput
              name="phone"
              control={control}
              formData={formData}
              errors={errors}
              label={t("phone", { ns: ["contacts"] })}
              placeholder={t("enterPhone", { ns: ["contacts"] })}
              maxLength={20}
              datatestid={TestId.phone}
            />
          </Box>
          <Box className={classes.textareacontainer}
          >
            <CTextArea
              name="notes"
              control={control}
              formData={formData}
              errors={errors}
              label={t("notes", { ns: ["contacts"] })}
              placeholder={t("enterNotes", { ns: ["contacts"] })}
              maxLength={1000}
              rows={4}
              datatestid={TestId.notes}
            />
          </Box>
          <Box className={classes.contactbtncontainer}>
            <Button
              variant="outlined"
              type="button"
              data-testId={TestId.cancelbtn}
              customStyle={{ marginRight: "8px" }}
              onClick={handleCancelClick}
              label={t("cancel", { ns: ["contacts"] })}
            />
            <Button
              variant="contained"
              type="submit"
              data-testId={TestId.cancelbtn}
              form="contactForm"
              label={t("save", { ns: ["contacts"] })}
              disabled={!isSaveButtonEnabled || isDeleting}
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
    </Box>
  );
};

export default ContactForm;
