import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import { TaskGroupFormProps } from "../model/TaskGroupInterface";

const TaskGroupFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: TaskGroupFormProps) => {
  const { t } = useTranslation(["TaskGroup", "common"]);
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );

  const schema = useMemo(() => {
    let baseSchema: yup.ObjectShape = {
      id: yup.number().required(),
      MaintenanceGroupName: yup
        .string()
        .trim()
        .required(t("MaintenanceGroupNameRequired", { ns: ["TaskGroup"] })),

      GroupDescription: yup
        .string()
        .trim()
        .required(t("GroupDescriptionRequired", { ns: ["TaskGroup"] })),
      MaintenanceTask: yup
        .string()
        .trim()
        .required(t("MaintenanceTaskRequired", { ns: ["TaskGroup"] })),
    };

    return yup.object().shape(baseSchema);
  }, []);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues,
  });

  const handleWorkflow = (workflow: any) => {
    setValue("workFlowRoleIds", workflow, {
      shouldDirty: true,
    });
  };

  const onSubmit = (data: any) => {
    if (data?.id === 0) {
      console.log("Add user", data);
    } else {
      console.log("edit user", data);
    }
  };

  return {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    handleDrawerClose,
    updateList,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    handleWorkflow,
    setValue,
  };
};

export default TaskGroupFormHandler;
