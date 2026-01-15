import { useState, useEffect, useCallback, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { AddContact, UpdateContact } from "../providers/ContactsProvider";
import { showToast } from "../../../../components/toast/Toast";

import { NAME, PHONE, USER_EMAIL } from "../../../../core/utilities/Regex";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import { ERROR, SUCCESS } from "../../../../core/constants/AppConstants";

const isEqual = (obj1: any, obj2: any): boolean => {
  return JSON.stringify(obj1) === JSON.stringify(obj2);
};

const ContactFormHandler = ({
  onSubmitSuccess,
  handleCancelNew,
  formData,
}: any) => {
  const { t } = useTranslation(["common", "contacts"]);
  const [isDeleting, _setIsDeleting] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [initialValues, setInitialValues] = useState<any>({
    id: 0,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    notes: "",
  });
  const [isSaveButtonEnabled, setIsSaveButtonEnabled] = useState(false);
  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );

  const schema = useMemo(
    () =>
      yup.object().shape({
        id: yup.number(),
        email: yup
          .string()
          .max(200, t("emailMaxLength", { ns: ["contacts"] }))
          .required(t("emailRequired", { ns: ["contacts"] }))
          .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] }))
          .matches(USER_EMAIL, t("invalidEmail", { ns: ["contacts"] }))
          .trim(),
        firstName: yup
          .string()
          .max(100, t("firstNameMaxLength", { ns: ["contacts"] }))
          .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] }))
          .matches(NAME, t("firstNamePattern", { ns: ["contacts"] }))
          .trim(),
        lastName: yup
          .string()
          .max(100, t("lastNameMaxLength", { ns: ["contacts"] }))
          .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] }))
          .matches(NAME, t("lastNamePattern", { ns: ["contacts"] }))
          .trim(),
        company: yup
          .string()
          .max(100, t("companyMaxLength", { ns: ["contacts"] }))
          .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] }))
          .matches(NAME, t("companyPattern", { ns: ["contacts"] }))
          .trim(),
        phone: yup
          .string()
          .max(20, t("phoneMaxLength", { ns: ["contacts"] }))
          .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] }))
          .matches(PHONE, t("phonePattern", { ns: ["contacts"] }))
          .trim(),
        notes: yup
          .string()
          .max(1000, t("notesMaxLength", { ns: ["contacts"] }))
          .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] }))
          .matches(/^[^<]*$/, t("notesNoHtml", { ns: ["contacts"] }))
          .trim(),
      }),
    [t]
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: formData,
    reValidateMode: "onChange",
  });

  const watchedValues = useWatch({ control });

  const checkFormDirty = useCallback(() => {
    const currentFormData = watchedValues;
    return !isEqual(currentFormData, initialValues);
  }, [watchedValues, initialValues]);

  useEffect(() => {
    const hasChanges = checkFormDirty();
    setIsSaveButtonEnabled(isValid && hasChanges && !isDeleting);
  }, [watchedValues, initialValues, isValid, checkFormDirty, isDeleting]);

  useEffect(() => {
    if (formData) {
      setInitialValues(formData);
      reset(formData);
    }
  }, [formData, reset]);

  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );

  const handleCancelDialog = useCallback(() => {
    setOpenDialog(false);
  }, []);

  const handleCancelClick = useCallback(() => {
    if (checkFormDirty()) {
      setOpenDialog(true);
    } else {
      handleCancelNew();
    }
  }, [checkFormDirty, handleCancelNew]);

  const handleDialogClose = useCallback(() => {
    setOpenDialog(false);
    handleCancelNew();
  }, [handleCancelNew]);

  const onSubmit = useCallback(
    async (data: any) => {
      setIsSaveButtonEnabled(false);
      const payload = {
        id: data.id,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        notes: data.notes,
        company: data.company,
        siteName: defaultSite,
      };
      const action = data.id === 0 ? AddContact : UpdateContact;

      const res = await action(payload);
      if (res.status === 201 || res.status === 200) {
        showToast(
          t(data.id === 0 ? "contactAdded" : "contactUpdated", {
            ns: ["common", "contacts"],
          }),
          SUCCESS
        );
        onSubmitSuccess();
        setInitialValues(data);
        reset(data);
        setIsSaveButtonEnabled(false);
        handleCancelNew();
      } else if (res && res.status === 400) {
        showToast(t("contactExists", { ns: ["common"] }), ERROR);
      }
    },
    [handleCancelNew, onSubmitSuccess, t, reset]
  );

  return {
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
    isValid,
    isSaveButtonEnabled,
  };
};

export default ContactFormHandler;
