import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import { GlossaryFormProps, IGlossaryInput } from "../modal/GlossaryInterface";
const isEqual = (obj1: any, obj2: any): boolean => {
  return JSON.stringify(obj1) === JSON.stringify(obj2);
};

export const GlossaryFormHandler = ({
  formData,
  handleCancel,
  onSubmit,
  schema,
}: GlossaryFormProps) => {
  const { t } = useTranslation(["common", "glossary"]);
  const [isFormValid, setIsFormValid] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [initialFormData, setInitialFormData] = useState(formData);
  const {
    control,
    handleSubmit,
    formState: { errors, isValid, dirtyFields },
    watch,
    reset,
  } = useForm<IGlossaryInput>({
    resolver: yupResolver(schema),
    defaultValues: formData,
    reValidateMode: "onChange",
    mode: "onChange",
  });

  const termName = watch("termName");
  const definition = watch("definition");

  useEffect(() => {
    setInitialFormData(formData);
    reset(formData);
  }, [reset, formData]);

  const checkFormDirty = useCallback(() => {
    const currentFormData = { termName, definition };
    return !isEqual(currentFormData, initialFormData);
  }, [termName, definition, initialFormData]);

  useEffect(() => {
    const formIsValid: any = termName?.trim() !== "" && isValid;
    setIsFormValid(formIsValid);
    const fieldCheck = termName?.trim() !== "" || definition?.trim() !== "";
    setIsDirty(fieldCheck);
  }, [termName, definition, isValid]);

  const handleCancelClick = () => {
    if (checkFormDirty() && Object.keys(dirtyFields).length > 0) {
      setIsDialogOpen(true);
    } else {
      handleCancel();
    }
  };

  const handleDialogConfirm = () => {
    setIsDialogOpen(false);
    handleCancel();
  };

  const handleDialogCancel = () => {
    setIsDialogOpen(false);
  };

  const dialogContent = {
    title: t("cancelHeader", { ns: ["common"] }),
    content: t("cancelContent", { ns: ["common"] }),
    cancel: t("cancel", { ns: ["common"] }),
    ok: t("cancelOk", { ns: ["common"] }),
    termName: termName,
  };

  const isSaveButtonEnabled =
    isFormValid && isDirty && Object.keys(dirtyFields).length > 0;

  return {
    control,
    handleSubmit,
    errors,
    isFormValid: isSaveButtonEnabled,
    isDialogOpen,
    termName,
    handleCancelClick,
    handleDialogConfirm,
    handleDialogCancel,
    dialogContent,
    onSubmit,
  };
};
