import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useMemo, useState, useEffect } from "react";
import { showToast } from "../../../components/toast/Toast";
import { AddWorkflow, EditWorkflow } from "../providers/WorkflowProviders";
import { WORKFLOW_NAME } from "../../../core/utilities/Regex";

const WorkflowFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: any) => {
  const { t } = useTranslation(["common", "workflow"]);
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [bpmnContent, setBpmnContent] = useState<string>("");

  const schema = yup.object().shape({
    id: yup.number().required(),
    workflowName: yup
      .string()
      .required(t("nameRequired", { ns: ["workflow"] }))
      .transform((value, originalValue) =>
        originalValue === "" ? null : value
      )
      .matches(/^(?!.*\s{2,}).*$/, t("noConsecutiveSpaces", { ns: ["common"] }))
      .matches(/^(?!.*<[^>]*>).*$/, t("noHtmlTags", { ns: ["common"] }))
      .matches(/^[^@&$%*]*$/, t("noSpecialCharacters", { ns: ["common"] }))
      .matches(WORKFLOW_NAME, t("invalidName", { ns: ["workflow"] }))
      .trim(),
    normalisedName: yup
      .string()
      .required(t("normalisedNameRequired", { ns: ["workflow"] }))
      .transform((value, originalValue) =>
        originalValue === "" ? null : value
      )
      .matches(/^\s*[^\s]+\s*$/, t("noSpaces", { ns: ["common"] }))
      .trim(),
    file: yup
      .mixed()
      .test(
        "fileRequired",
        t("fileRequired", { ns: ["workflow"] }),
        function (value) {
          if (defaultValues.id !== 0) {
            return value instanceof File || uploadedFile !== null;
          }
          return value instanceof File || uploadedFile !== null;
        }
      )
      .test("fileType", t("invalidFileType", { ns: ["workflow"] }), (value) => {
        const file = value || uploadedFile;
        if (!file) return true;
        return file instanceof File && file.name.endsWith(".bpmn");
      })
      .test("fileSize", t("fileTooLarge", { ns: ["workflow"] }), (value) => {
        const file = value || uploadedFile;
        if (!file || !(file instanceof File)) return true;
        const maxSize = 5 * 1024 * 1024;
        return file.size <= maxSize;
      }),
  });

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      ...defaultValues,
      file: null,
    },
  });
  const handleFileUpload = async (file: File | null) => {
    try {
      if (file) {
        const content = await file.text();
        setBpmnContent(content);
        setUploadedFile(file);
        setValue("file", file, { shouldValidate: true, shouldDirty: true });
      } else {
        setBpmnContent("");
        setUploadedFile(null);
        setValue("file", null, { shouldValidate: true });
      }
    } catch (error) {
      console.error("Error reading file:", error);
      showToast(t("fileReadError", { ns: ["workflow"] }), "error");
    }
  };
  useEffect(() => {
    if (defaultValues?.filePath && defaultValues.id !== 0) {
      fetch(defaultValues.filePath)
        .then((response) => response.text())
        .then((content) => {
          setBpmnContent(content);
          const fileName = defaultValues.filePath.split("/").pop();
          const file = new File([content], fileName || "uploaded.bpmn");
          setUploadedFile(file);
          setValue("file", file, { shouldValidate: true, shouldDirty: false });
        })
        .catch((error) => {
          console.error("Error loading existing BPMN:", error);
        });
    }
  }, [defaultValues.filePath, defaultValues.id, setValue]);

  useEffect(() => {
    if (!uploadedFile && defaultValues.id !== 0) {
      setValue("file", null, { shouldValidate: true });
    }
  }, [uploadedFile, defaultValues.id, setValue]);

  const onSubmit = async (data: any) => {
    const formData = new FormData();
    formData.append("workflowName", data.workflowName);
    formData.append("normalisedName", data.normalisedName);
    formData.append("id", data.id.toString());

    if (data.id === 0) {
      if (uploadedFile) {
        formData.append("file", uploadedFile);
      }
    } else {
      const defaultFileName = defaultValues?.filePath
        ? defaultValues.filePath.split("/").pop()
        : null;

      if (
        uploadedFile &&
        (!defaultFileName || uploadedFile.name !== defaultFileName)
      ) {
        formData.append("file", uploadedFile);
      }
    }

    try {
      if (data.id === 0) {
        const res = await AddWorkflow(formData);
        if (res.status === 201) {
          showToast(t("workflowCreated", { ns: ["workflow"] }), "success");
          updateList();
          handleDrawerClose();
        }
      } else {
        const res = await EditWorkflow(formData);
        if (res.status === 200) {
          showToast(t("workflowUpdated", { ns: ["workflow"] }), "success");
          updateList();
          handleDrawerClose();
        }
      }
    } catch (error: any) {
      if (error?.response?.status === 400) {
        showToast(error?.response?.data?.message, "error");
      } else if (error?.response?.status === 500) {
        showToast(t("workflowError", { ns: ["workflow"] }), "error");
      } else if (error?.response?.status === 401) {
        showToast(t("unauthorized", { ns: ["common"] }), "error");
      }
    }
  };

  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );
  const hasFileError = errors.file?.message && uploadedFile !== null;
  return {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    uploadedFile,
    bpmnContent,
    hasFileError,
    setUploadedFile: handleFileUpload,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
    setValue,
  };
};

export default WorkflowFormHandler;
