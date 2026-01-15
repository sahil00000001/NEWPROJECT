import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AddRelation, GetRelations } from "../../providers/TicketsProvider";
import { showToast } from "../../../../components/toast/Toast";
import {
  CostFormHandlerProps,
  RelationFormValues,
} from "../../model/TicketsInterface";
import { debounce } from "@mui/material";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";

const RelationFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  ticketId,
}: CostFormHandlerProps) => {
  const { t } = useTranslation(["common"]);
  const [relationOptions, setrelationOptions] = useState<any>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [relationSearchTerm, setrelationSearchTerm] = useState<string>("%");
  const [relationLoading, setrelationLoading] = useState<boolean>(false);
  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );
  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );
  const schema = yup.object().shape({
    ticketIdRelation: yup
      .string()
      .required(t("Ticket ID is required", { ns: ["AllTickets"] })),
  });
  const {
    control,
    watch,
    register,
    handleSubmit,
    formState: { errors, isValid, isDirty },
  } = useForm<any>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues,
  });
  const watchedInputValue = watch();
  const onSubmit = (data: RelationFormValues) => {
    data.ticketId = ticketId;
    if (data?.ticketIdRelation) {
      AddRelation(data)
        .then((res: any) => {
          if (res.status === 201) {
            showToast(
              t("relationAddedSuccessfully", {
                ns: ["AllTickets"],
              }),
              "success"
            );
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast(
              t("maintenaceCostNotCreated", {
                ns: ["AllTickets"],
              }),
              "error"
            );
          } else if (error?.response?.status === 401) {
            showToast("Unauthorized", "error");
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    }
  };

  const fetchRelationOptions = useCallback(
    debounce((query: string, isInitialLoad: boolean = false) => {
      const payload = {
        searchTerm: query ? query : "%",
        currentTicketId: ticketId,
        siteId: currentSiteId,
      };
      setrelationLoading(true);
      if (!isInitialLoad) {
        setrelationOptions([]);
      }

      GetRelations(payload)
        .then((response: any) => {
          const updatedData = (response?.data || []).map((item: any) => ({
            ...item,
            id: item?.ticketId, // or any logic to set id
            name: `${item?.ticketId} - ${item?.description}`, // or any logic to set name
          }));
          setrelationOptions(updatedData || []);
        })
        .catch((_error: any) => {
          setrelationOptions([]);
        })
        .finally(() => {
          setrelationLoading(false);
        });
    }, 300),
    []
  );
  useEffect(() => {
    if (relationSearchTerm !== "") {
      fetchRelationOptions(relationSearchTerm, false);
    }
  }, [relationSearchTerm, fetchRelationOptions]);

  useEffect(() => {
  }, [watchedInputValue]);

  return {
    control,
    errors,
    isValid,
    isDirty,
    watchedInputValue,
    warningDialogOpen,
    dialogCancelContent,
    isSubmitting,
    relationSearchTerm,
    relationLoading,
    relationOptions,
    handleDrawerClose,
    updateList,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    setrelationSearchTerm,
    setrelationOptions,
  };
};

export default RelationFormHandler;
