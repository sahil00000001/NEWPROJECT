import { useEffect, useMemo, useState } from "react";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState } from "../../../store/Store";
import { HeatmapData, WorkflowOption } from "../model/NewTicketInterface";
import {
  AddTickets,
  GetworflowHeatmap,
  GetWorkFlowTaskById,
  WorkFlowList,
  WorkFlowThumbnail,
} from "../provider/NewTicketProvider";
import { showToast } from "../../../components/toast/Toast";
import { SINGLE_SPACE_BETWEEN_WORDS } from "../../../core/utilities/Regex";
import {
  DRILL_PREFIX,
  URL_TICKET_DETAILS,
} from "../constants/NewTicketConstants";
import i18n from "../../../core/i18n/i18n";
const VISIBLE_ICONS_COUNT = 6;

const NewTicketHandler = () => {
  const { t } = useTranslation(["users", "common"]);
  const userEmail = useSelector((store: RootState) => store.appState.userEmail);
  const defaultSite = useSelector((store: any) => store.appState);
  const [bpmnContent, setBpmnContent] = useState<string>("");
  const [workflowoption, setworkflowoption] = useState<WorkflowOption[]>([]);
  const [workFlowThumbnailList, setWorkFlowThumbnailList] = useState<any>([]);
  const [selectedTicket, setSelectedTicket] = useState<number | null>(null);
  const [activeTicket, setActiveTicket] = useState<any | null>(null);
  const [defaultValues] = useState<any>({
    id: null,
    title: "",
    workflowId: null,
  });
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [rolePermissionforWorkflow, setRolePermissionforWorkflow] = useState<any>(null);
  const navigate = useNavigate();

  const [hoveredIcon, setHoveredIcon] = useState<number | null>(null);
  const [carouselIndex, setCarouselIndex] = useState<number>(0);

  const maxCarouselIndex = Math.max(
    0,
    (workFlowThumbnailList?.length || 0) - VISIBLE_ICONS_COUNT
  );

  const handlePrevious = () => {
    setCarouselIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCarouselIndex((prev) => Math.min(maxCarouselIndex, prev + 1));
  };

  const visibleTickets = useMemo(() => {
    if (!workFlowThumbnailList) return [];
    return workFlowThumbnailList.slice(
      carouselIndex,
      carouselIndex + VISIBLE_ICONS_COUNT
    );
  }, [workFlowThumbnailList, carouselIndex]);

  useEffect(() => {
    if (activeTicket) {
      updateFormSelection(activeTicket);
    }
  }, [activeTicket]);

  const getWorkflowList = async () => {
    try {
      const res = await WorkFlowList();
      if (res?.data?.length > 0) {
        setworkflowoption(res?.data);
      }
    } catch (error) {
      showToast(t("workflowListError", { ns: ["AllTickets"] }), "error");
    }
  };

  const getRolePermissionforWorkflow = (id: number) => {
    const SiteId =
      defaultSite?.currentSiteId || id || defaultSite.defaultSiteID;
    // return;
    GetWorkFlowTaskById(SiteId).then((res: any) => {
      if (res?.data) {
        setRolePermissionforWorkflow(res?.data);
      }
    });
  };

  const getWorkflowThumbnail = () => {
    WorkFlowThumbnail().then((res: any) => {
      const modifiedData = res?.data.map((workflow: any) => ({
        id: workflow?.id,
        title: workflow?.name,
        icon: workflow?.icon,
        description: workflow?.description,
        file: workflow?.file,
      }));
      setWorkFlowThumbnailList(modifiedData);
    });
  };
  useEffect(() => {
    getWorkflowList();
    getWorkflowThumbnail();
  }, []);
  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          {
            value: t("Ticket", { ns: ["AllTickets"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("New-Ticket", { ns: ["AllTickets"] }),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  const fetchBpmnContent = async (filePath: string) => {
    const modifyRoute = import.meta.env.VITE_API_URL;

    try {
      const response = await fetch(modifyRoute.split("/api")[0] + filePath);
      const content = await response.text();
      setBpmnContent(content);
    } catch (error) {
      console.error("Error fetching BPMN content:", error);
    }
  };

  const schema = useMemo(() => {
    let baseSchema: any = {
      id: yup.number().nullable(),
      title: yup
        .string()
        .matches(SINGLE_SPACE_BETWEEN_WORDS, {
          message: t("singleSpaceBetweenWords", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        })
        .required(t("TicketTitleReq", { ns: ["AllTickets"] }))
        .trim(),
      workflowId: yup.string().required("Workflow selection is required"),
    };

    return yup.object().shape(baseSchema);
  }, [t]);

  const {
    control,
    watch,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: defaultValues,
  });

  const watchedInputValue = watch(defaultValues);
  const getHeatmap = (ticket: any) => {
    GetworflowHeatmap({
      workflowId: ticket?.id,
      workflowName: ticket?.name,
      siteId: defaultSite?.defaultSiteID,
    }).then((res: any) => {
      // console.log("22222", res.data.workflowHeatmapTasks);
      setHeatmapData(res.data.workflowHeatmapTasks);
      getRolePermissionforWorkflow(defaultSite?.defaultSiteID);
    });
  };

  useEffect(() => {
    if (watchedInputValue?.workflowId) {
      const ticket = workflowoption.find((ticket: any) => {
        return ticket?.id === watchedInputValue?.workflowId;
      });
      setActiveTicket(ticket);
      getHeatmap(ticket);
    }
  }, [watchedInputValue?.workflowId]);

  const updateFormSelection = (activeTicket: any) => {
    setValue("workflowId", activeTicket?.id, {
      shouldDirty: true,
      shouldValidate: true,
    });
    fetchBpmnContent(activeTicket.file);
    if (activeTicket && import.meta.env.VITE_APP_NAME === "ClientPortal") {
      setValue("title", activeTicket.name, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  const onSubmit = async (data: any) => {
    const payload = {
      wid: data?.workflowId,
      title: data.title,
      sid: defaultSite?.defaultSiteID,
      isDrill: data?.title?.includes(DRILL_PREFIX) ? true : false,
    };

    try {
      const res = await AddTickets(payload);
      if (res.status === 200 && res.data) {
        showToast(t("ticketCreated", { ns: ["AllTickets"] }), "success");
        // await updateList();
        if (res.data.id) {
          const ticketPath = `/${defaultSite?.defaultSite}${URL_TICKET_DETAILS}${res.data.id}`;
          navigate(ticketPath, { replace: true });
        }
      }
    } catch (error: any) {
      if (error?.response?.status === 400) {
        showToast(error?.response?.data?.message, "error");
      } else if (error?.response?.status === 500) {
        showToast(t("ticketError", { ns: ["AllTickets"] }), "error");
      } else if (error?.response?.status === 401) {
        showToast(t("unauthorized", { ns: ["AllTickets"] }), "error");
      }
    }
  };

  return {
    control,
    errors,
    isValid,
    isDirty,
    userEmail,
    bpmnContent,
    breadcrumbs,
    workflowoption,
    selectedTicket,
    workFlowThumbnailList,
    activeTicket,
    watchedInputValue,
    setActiveTicket,
    setSelectedTicket,
    register,
    handleSubmit,
    onSubmit,
    setValue,
    getWorkflowList,
    heatmapData,
    rolePermissionforWorkflow,
    hoveredIcon,
    setHoveredIcon,
    carouselIndex,
    setCarouselIndex,
    maxCarouselIndex,
    handlePrevious,
    handleNext,
    visibleTickets,
    VISIBLE_ICONS_COUNT,
  };
};

export default NewTicketHandler;
