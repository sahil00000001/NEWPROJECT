import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { setRefreshLink } from "../redux/TicketsRedux";
import { showToast } from "../../../components/toast/Toast";
import { SUCCESS } from "../constants/TicketsConstants";
import { AddLinks, EditLink } from "../providers/TicketsProvider";
import { SITEURL_PATTERNS } from "../../../core/utilities/Regex";
import { t } from "i18next";

const AddLinksModalHandler = ({ cardDatamain, handleClose, editData, isEdit }: any) => {
  const dispatch = useDispatch();

  // Yup validation schema
  const schema = yup.object().shape({
    Link: yup
      .string()
      .trim()
      .required(t("linkrequired" , {ns: ["AllTickets"]}))
      .max(500, t("linklimit", {ns: ["AllTickets"]}))
      .matches(SITEURL_PATTERNS, t("validURL", {ns: ["AllTickets"]})),

  Description: yup
  .string()
  .trim()
  .max(500, t("descriptionlimit", {ns: ["AllTickets"]}))
  .nullable()
  .transform((value) => (value?.trim() === "" ? null : value))
  .test(
    "no-multiple-spaces",
    t("singleSpaceAllowed", { ns: ["roles"] }),
    (value) => !value || !/\s{2,}/.test(value)
  )

  });

  const {
    control,
    watch,
    handleSubmit,
    formState: { errors, isValid },
    setValue,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      Link: "",
      Description: "",
    },
  });

  const formData = watch();

  useEffect(() => {
    if (isEdit && editData) {
      const linkValue = editData.linkRaw || editData.link || editData.Link || "";
      const descriptionValue = editData.descriptionRaw || editData.description || editData.Description || "";
      
      setValue("Link", linkValue);
      setValue("Description", descriptionValue);
    } else {
      reset({
        Link: "",
        Description: "",
      });
    }
  }, [isEdit, editData, setValue, reset]);

  const getTaskId = () => {
    let taskId = cardDatamain?.pendingTask?.TaskId ||
                cardDatamain?.pendingTask?.taskId ||
                cardDatamain?.pendingTask?.id ||
                cardDatamain?.pendingTask?.Id;
    
    if (!taskId) {
      taskId = cardDatamain?.TaskId ||
              cardDatamain?.taskId ||
              cardDatamain?.id ||
              cardDatamain?.Id;
    }
    
    return taskId;
  };

  const addLinks = (data: any) => {
    const taskId = getTaskId();
    
    if (!taskId || taskId <= 0) {
      showToast("Invalid Task ID", "error");
      return;
    }

    const payload = {
      Id: 0,
      taskId: taskId,
      Link: data.Link.trim(),
      Description: data.Description?.trim() || "",
    };

    AddLinks(payload)
      .then((response: any) => {
        if (response) {
          dispatch(setRefreshLink(true));
          reset();
          handleClose();
          showToast(t("Linkadded", {ns:["AllTickets"]}), SUCCESS);
        }
      })
      .catch((_error: any) => {
        showToast("Error adding link. Please try again.", "error");
      });
  };

  const editLink = (data: any) => {
    const taskId = getTaskId();

    if (!taskId || taskId <= 0) {
      showToast("Invalid Task ID", "error");
      return;
    }

    if (!editData || !editData.id) {
      showToast("Invalid link data. Please try again.", "error");
      return;
    }

    const payload = {
      id: parseInt(editData.id, 10),
      taskId: taskId,
      link: data.Link.trim(),
      description: data.Description?.trim() || "",
    };

    EditLink(payload)
      .then((response: any) => {
        if (response) {
          dispatch(setRefreshLink(true));
          reset();
          handleClose();
          showToast(t("Linkupdated", {ns:["AllTickets"]}), SUCCESS);
        }
      })
      .catch((_error: any) => {
        showToast("Error editing link. Please try again.", "error");
      });
  };

  const onSubmit = (data: any) => {
    if (isEdit) {
      editLink(data);
    } else {
      addLinks(data);
    }
  };

  const handleLinkClose = () => {
    reset();
  };

  return { 
    formData, 
    errors, 
    control,
    handleSubmit,
    onSubmit,
    handleLinkClose,
    isValid 
  };
};

export default AddLinksModalHandler;