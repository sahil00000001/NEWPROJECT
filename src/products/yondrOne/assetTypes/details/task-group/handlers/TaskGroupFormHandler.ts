import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import { TaskGroupFormProps } from "../model/TaskGroupInterface";
import { ERROR, SUCCESS } from "../constants/TaskGroupConstants";
import { showToast } from "../../../../../../components/toast/Toast";
import { AddTaskGroup } from "../providers/TaskGroupProvider";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

const TaskGroupFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: TaskGroupFormProps) => {
  const { t } = useTranslation(["TaskGroup", "common"]);
  const { id } = useParams();
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const defaultSite = useSelector((store: any) => store.appState);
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
      name: yup
        .string()
        .trim()
        .required(t("MaintenanceGroupNameRequired", { ns: ["TaskGroup"] })),

      // GroupDescription: yup
      //   .string()
      //   .trim()
      //   .required(t("GroupDescriptionRequired", { ns: ["TaskGroup"] })),
      TaskTypeID: yup
        .array()
        .of(yup.number().required())
        .required(t("MaintenanceTaskRequired", { ns: ["TaskGroup"] }))
        .min(1, t("MaintenanceTaskRequired", { ns: ["TaskGroup"] })),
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
      const Paylod = {
        id: 0,
        name: data.name,
        siteName: defaultSite.defaultSite,
        assetTypeId: id,
        assetTypeTasksIds: data.TaskTypeID,
      };
      AddTaskGroup(Paylod)
        .then((res: any) => {
          if (res?.status === 201 || res?.status === 200) {
            showToast(t("UserCreated", { ns: ["users"] }), SUCCESS);
            // updateList?.();
            handleDrawerClose?.();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, ERROR);
          } else if (error?.response?.status === 500) {
            showToast(t("UserNotCreated", { ns: ["users"] }), ERROR);
          } else if (error?.response?.status === 401) {
            showToast(t("Unauthorized", { ns: ["users"] }), ERROR);
          }
        });
    } else {
      //   {
      //     "id": 24,
      //     "name": "Test 123",
      //     "createdBy": "sysadmin",
      //     "createdOn": "2025-01-30T11:49:50.18",
      //     "modifiedBy": null,
      //     "modifiedOn": "2025-01-31T06:02:58.043",
      //     "siteName": "NDHR1",
      //     "taskNames": "Task 3 for Group 3",
      //     "frequency": 90,
      //     "frequencyId": 1,
      //     "assetType": "Asset Type 1",
      //     "inHouse": true,
      //     "vendorName": "Auto",
      //     "riskMapping": "Sev0",
      //     "fieldId": 1,
      //     "TaskTypeID": [
      //         1
      //     ]
      // }
      // const paylod = {};
      // UpadteTaskGroup(data)
      //   .then((res: any) => {
      //     if (res?.status === 200) {
      //       showToast(t("UserUpdated", { ns: ["users"] }), SUCCESS);
      //       updateList?.();
      //       handleDrawerClose?.();
      //     }
      //   })
      //   .catch((error: any) => {
      //     if (error?.response?.status === 400) {
      //       showToast(error?.response?.data?.message, ERROR);
      //     } else if (error?.response?.status === 500) {
      //       showToast(t("UserNotUpdated", { ns: ["users"] }), ERROR);
      //     } else if (error?.response?.status === 401) {
      //       showToast(t("Unauthorized", { ns: ["users"] }), ERROR);
      //     }
      //   });
      // console.log("edit user", data);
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
