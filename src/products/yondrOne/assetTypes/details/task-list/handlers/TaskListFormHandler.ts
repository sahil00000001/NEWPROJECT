import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import { TaskListFormProps } from "../model/TaskListInterface";
import { ERROR, SUCCESS } from "../constants/TaskListConstants";
import { showToast } from "../../../../../../components/toast/Toast";
import { postMaintenanceTask, putMaintenanceTask } from "../providers/TaskListProvider";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

const TaskListFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: TaskListFormProps) => {

  const { t } = useTranslation(["maintenanceTasks", "common"]);
  const { id } = useParams();

  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const defaultSite = useSelector((store: any) => store.appState);

  // TODO: Move dialogCancelContent to common file.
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
      //  TODO: Add validation for TaskListForm.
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
 
  const onSubmit = async (data: any) => {
    const isUpdate = data?.id !== 0;
    const payload = {
      "id": isUpdate ? Number(data?.id) : 0,
      "assetTypeId": isUpdate ? Number(data?.assetTypeId) : Number(id),
      "name": data?.name,
      "siteName": defaultSite?.defaultSite,
      "statutoryCompliance": data?.statutoryCompliance ? true : false,
      "inHouse": data?.inHouse ? true : false,
      "vendorId": Number(data?.vendorId),
      "riskMappingId": Number(data.riskMappingId),
      "frequency": Number(data.frequency),
      "frequencyId": Number(data.frequencyId)
    };
    try {
      const response = isUpdate ? await putMaintenanceTask(payload) : await postMaintenanceTask(payload);
      if (response) {
        if (response?.status === 201 || response.status === 200) {
           showToast(t(`${isUpdate ? "TaskUpdatedSuccessfully" : "TaskCreatedSuccessfully"}`, { ns: ["maintenanceTasks"] }), SUCCESS);
          // updateList?.();
          handleDrawerClose?.();
        }
      }
    } catch (error: any) {
      if (error?.response?.status === 400) {
        showToast(error?.response?.data?.message, ERROR);
      } else if (error?.response?.status === 500) {
        showToast(t(`${isUpdate ? "TaskNotUpdated" : "TaskNotCreated"}`, { ns: ["maintenanceTasks"] }), ERROR);
      } else if (error?.response?.status === 401) {
        showToast(t("Unauthorized", { ns: ["users"] }), ERROR);
      }
    };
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

export default TaskListFormHandler;