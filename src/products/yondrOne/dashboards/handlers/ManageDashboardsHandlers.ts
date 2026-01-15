import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import {
  DashboardsList,
  GetDashboardById,
  GetDashboardWidgets,
  SaveUDashboardById,
  SaveUserDashboardPreference,
  WidgetList,
} from "../providers/DashboardsProviders";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import i18n from "../../../../core/i18n/i18n";
import { LIST_PAYLOAD } from "../constants/DashboardsConstants";
import { showToast } from "../../../../components/toast/Toast";

const ManageDashboardsHandler = () => {
  const { dashId } = useParams<{ dashId: string }>();
  const [widgetList, setWidgetList] = useState<any>([]);
  const [dashboardLayout, setDashboardLayout] = useState<any>([]);

  // Simulated API response with existing widgets and their positions
  const [layouts, setLayouts] = useState<any>({ lg: [], xs: [], sm: [] });
  const [selectedWidgets, setSelectedWidgets] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [tempSelectedWidgets, setTempSelectedWidgets] = useState<string[]>([]);

  const [dashboardList, setDashboardList] = useState<any>([]);
  const [selectedDashboard, setselectedDashboard] = useState<any>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );
  const siteId = useSelector((store: any) => store.appState)?.currentSiteId;
  const { t } = useTranslation(["common", "sites"]);
  const navigate = useNavigate();
  const location = useLocation();

  const isManageDashboard =
    window.location.pathname?.split("/").pop() === "my-dashboard";

  const nameRef = useRef("");
  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite ? "/" + defaultSite + "/home" : "/home",
        isActive: true,
        children: isManageDashboard
          ? [
              {
                value: t("myDashboard", { ns: ["dashboard"] }),
                path: "/administration/dashboards",
                isActive: false,
              },
            ]
          : [
              {
                value: t("administration", { ns: ["dashboard"] }),
                path: "#",
                isActive: false,
              },
              {
                value: t("dashboards", { ns: ["dashboard"] }),
                path: "/administration/dashboards",
                isActive: true,
              },
              ...(nameRef?.current
                ? [
                    {
                      value: nameRef.current,
                      path: "",
                      isActive: false,
                    },
                  ]
                : []),
            ],
      },
    ],
    [t, i18n.language, isManageDashboard, nameRef?.current]
  );

  const updateBreadcrumbsName = (name: string) => {
    nameRef.current = name;
    breadcrumbs?.forEach((breadcrumb, index) => {
      if (index === 0) {
        breadcrumb.children.forEach((child, childIndex) => {
          if (childIndex === 1) {
            child.value = nameRef.current;
          }
        });
      }
    });
  };

  useEffect(() => {
    setLayouts({ lg: [], xs: [], sm: [] });
    setSelectedWidgets([]);
    if (siteId && siteId !== 0) {
      getWidgetList();
    }
    getDashboardsList();
    if (dashId) {
      GetDashboardWidgetById(dashId);
    } else {
      getDashboard();
    }
  }, [dashId, location, siteId]);

  useEffect(() => {
    if (dashboardLayout?.length > 0) {
      setMounted(true);

      // Create standardized layout for all breakpoints
      const standardLayout = dashboardLayout.map((item: any) => ({
        w: 4,
        h: 8,
        x: 0,
        y: item.y,
        i: item.i,
        minW: 4,
        minH: 8,
        moved: false,
        static: false,
      }));

      // Create large screen layout
      const lgLayout = dashboardLayout.map((item: any) => ({
        i: item.i,
        x: item.x,
        y: item.y,
        w: Math.min(item.w, 12),
        h: 8,
      }));

      setLayouts({
        lg: lgLayout,
        md: standardLayout,
        sm: standardLayout,
        xs: standardLayout,
        xxs: standardLayout,
      });

      setSelectedWidgets(dashboardLayout.map((widget: any) => widget.i));
    }
  }, [dashboardLayout]);

  useEffect(() => {
    if (isDrawerOpen) {
      setTempSelectedWidgets([...selectedWidgets]);
    }
  }, [isDrawerOpen]);

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setTempSelectedWidgets([...selectedWidgets]);
  };

  const handleDrawerSave = () => {
    setSelectedWidgets(tempSelectedWidgets);
    handleSave();
    setIsDrawerOpen(false);
  };

  const onLayoutChange = (layout: any, allLayouts: any) => {
    if (!allLayouts) return;

    const currentBreakpoint =
      window.innerWidth >= 1200
        ? "lg"
        : window.innerWidth >= 996
        ? "md"
        : window.innerWidth >= 768
        ? "sm"
        : window.innerWidth >= 480
        ? "xs"
        : "xxs";

    // Only update the current breakpoint's layout
    setLayouts((prevLayouts: any) => ({
      ...prevLayouts,
      [currentBreakpoint]: layout,
    }));
  };

  const toggleWidgetSelection = (widget: any) => {
    setTempSelectedWidgets((prev) => {
      const updatedSelectedWidgets = prev.includes(widget.id)
        ? prev.filter((id) => id !== widget.id)
        : [...prev, widget.id];
      const currentLayout = layouts.lg;
      const widgetsToKeep = currentLayout.filter((layoutWidget: any) =>
        updatedSelectedWidgets.includes(layoutWidget.i)
      );
      const GRID_COLUMNS = 12;
      const widgetsToAdd = updatedSelectedWidgets
        .filter((widgetId) => !currentLayout.some((w: any) => w.i === widgetId))
        .map((widgetId) => {
          const widget = widgetList.find((w: any) => w.id === widgetId);
          const lastWidget = widgetsToKeep[widgetsToKeep.length - 1] || {
            x: 0,
            y: 0,
            w: 0,
          };
          const nextX = lastWidget.x + lastWidget.w;
          const nextY =
            nextX >= GRID_COLUMNS ? lastWidget.y + lastWidget.h : lastWidget.y;

          return {
            i: widgetId,
            x: nextX >= GRID_COLUMNS ? 0 : nextX,
            y: nextY,
            w: widget?.w || 4,
            h: widget?.h || 8,
            minW: 4,
            minH: 8,
            maxW: 12,
            maxH: 16,
            title: t(widget?.title, { ns: ["common"] }),
            thumbnailUrl: widget?.thumbnailUrl,
          };
        });

      // Combine existing and new widgets
      const newLayout = [...widgetsToKeep, ...widgetsToAdd];
      setLayouts({ lg: newLayout });
      setSelectedWidgets(updatedSelectedWidgets);

      return updatedSelectedWidgets;
    });
  };

  const handleSave = () => {
    // Get current widget positions
    const currentLayout = layouts.lg;

    // Find widgets to keep (existing widgets that are still selected)
    const widgetsToKeep = currentLayout.filter((widget: any) =>
      tempSelectedWidgets.includes(widget.i)
    );

    // Get all currently selected widget IDs that aren't in the layout
    const widgetsToAdd = tempSelectedWidgets
      .filter((widgetId) => !currentLayout.some((w: any) => w.i === widgetId))
      .map((widgetId) => {
        const widget = widgetList.find((w: any) => w.id === widgetId);
        const lastWidget = widgetsToKeep[widgetsToKeep.length - 1] || { y: -8 };

        // Create new widget with all necessary properties
        return {
          i: widgetId,
          x: 0,
          y: lastWidget.y + 8,
          w: widget?.w || 4,
          h: widget?.h || 8,
          minW: 4,
          minH: 8,
          maxW: 12,
          maxH: 16,
          title: t(widget?.title, { ns: ["common"] }),
          thumbnailUrl: widget?.thumbnailUrl,
        };
      });

    // Combine existing and new widgets
    const newLayout = [...widgetsToKeep, ...widgetsToAdd];
    setLayouts({ lg: newLayout });
    setSelectedWidgets(tempSelectedWidgets);
  };
  const handleSaveChanges = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const currentBreakpoint =
      window.innerWidth >= 1200
        ? "lg"
        : window.innerWidth >= 996
        ? "md"
        : window.innerWidth >= 768
        ? "sm"
        : window.innerWidth >= 480
        ? "xs"
        : "xxs";

    // Get the current layout based on breakpoint
    const currentLayout = layouts[currentBreakpoint].map((item: any) => ({
      i: item.i,
      x: item.x,
      y: item.y,
      w: item.w,
      h: item.h,
    }));

    // Save the current layout
    saveUserPreference(currentLayout)
      .then((res: any) => {
        if (res) {
          showToast(
            t("Preferencessavedsuccessfully", { ns: ["common"] }),
            "success"
          );

          // Update all breakpoint layouts with the current layout
          const updatedLayouts = {
            lg: currentBreakpoint === "lg" ? currentLayout : layouts.lg,
            md: currentBreakpoint === "md" ? currentLayout : layouts.md,
            sm: currentBreakpoint === "sm" ? currentLayout : layouts.sm,
            xs: currentBreakpoint === "xs" ? currentLayout : layouts.xs,
            xxs: currentBreakpoint === "xxs" ? currentLayout : layouts.xxs,
          };
          setLayouts(updatedLayouts);
        } else {
          showToast("Preferencesnotsaved", "error");
        }
      })
      .catch((error: any) => {
        if (error?.response?.status === 400) {
          showToast(error?.response?.data?.message || "Invalid data", "error");
        } else if (error?.response?.status === 500) {
          showToast("Failed to save preferences. Please try again.", "error");
        } else {
          showToast("An unexpected error occurred", "error");
        }
      })
      .finally(() => {
        setIsSubmitting(false);
      });
    setIsDrawerOpen(false);
  };
  const getWidgetList = () => {
    if (siteId && siteId !== 0) {
      WidgetList({ siteId }).then((res: any) => {
        setWidgetList(
          res?.data.map((widget: any) => ({
            ...widget,
            id: widget.id.toString(),
            w: 4,
            h: 8,
          }))
        );
      });
    }
  };

  const GetDashboardWidgetById = (id: any) => {
    GetDashboardById(id)
      .then((res: any) => {
        updateBreadcrumbsName(res?.data?.name);
        setselectedDashboard(res?.data);
        setDashboardLayout(JSON.parse(res?.data?.previewJson));
      })
      .catch((error: any) => {
        if (error) {
          navigate("/administration/dashboards");
        }
      });
  };

  const getDashboard = () => {
    const payload = {
      type: "dashboard",
      siteName: defaultSite || localStorage.getItem("siteName"),
    };
    GetDashboardWidgets(payload).then((res: any) => {
      updateBreadcrumbsName(res?.data?.name);
      setselectedDashboard(res?.data);
      const layout = res?.data;
      if (siteId && siteId !== 0) {
        WidgetList({ siteId }).then((res: any) => {
          setWidgetList(
            res?.data?.map((widget: any) => ({
              ...widget,
              id: widget.id.toString(),
              w: 4,
              h: 8,
            }))
          );

          const parsedLayout = JSON.parse(layout);
          const matchedWidgets = parsedLayout?.filter((layoutObj: any) =>
            res?.data?.some((widget: any) => widget.id == layoutObj.i)
          );

          setDashboardLayout(matchedWidgets);
        });
      }
    });
  };

  const getDashboardsList = () => {
    let payload = LIST_PAYLOAD;
    payload.siteName = defaultSite;
    DashboardsList(payload).then((res: any) => {
      if (res?.data?.dashboards?.length > 0) {
        const data = res?.data?.dashboards?.map((item: any) => {
          return {
            ...item,
            label: item?.name,
            createdOn: new Date(item?.createdOn + "Z").toISOString(),
            modifiedOn:
              item?.modifiedOn &&
              new Date(item?.modifiedOn + "Z")?.toISOString(),
          };
        });
        setDashboardList(data);
      } else {
        setDashboardList([]);
      }
    });
  };
  const saveUserPreference = (data: any): Promise<any> => {
    if (dashId) {
      const payload = {
        id: parseInt(dashId),
        previewJson: JSON.stringify(data),
      };
      return SaveUDashboardById(payload).then((res: any) => {
        if (res.status === 201 || res.status === 200) {
        }
        return res;
      });
    } else {
      const payload = {
        siteName: defaultSite,
        type: "dashboard",
        columnJson: JSON.stringify(data),
      };
      return SaveUserDashboardPreference(payload).then((res: any) => {
        return res;
      });
    }
  };

  const handleDashboardChange = (dashboard: any) => {
    navigate(`/administration/dashboards/manage/${dashboard?.id}`);
  };

  const resetLayout = () => {
    const updatedLayouts = { ...layouts };
    if (updatedLayouts.lg) {
      updatedLayouts.lg = updatedLayouts.lg
        .sort(
          (a: { y: number; x: number }, b: { y: number; x: number }) =>
            a.y - b.y || a.x - b.x
        )
        .map((item: { w: number; h: number }, index: number) => ({
          ...item,
          x: (index % 3) * item.w,
          y: Math.floor(index / 3) * item.h,
        }));
    }
    setLayouts(updatedLayouts);
  };

  const handleRemoveWidget = useCallback(() => {
    alert("Removing widget");
    // Implement your remove logic here
    // For example:
    // dispatch(removeWidgetAction(widgetId));
    // or
    // setWidgetList(prev => prev.filter(w => w.id !== widgetId));
  }, []);
  return {
    widgetList,
    dashboardLayout,
    mounted,
    layouts,
    setLayouts,
    tempSelectedWidgets,
    breadcrumbs,
    isDrawerOpen,
    dashboardList,
    selectedDashboard,
    handleRemoveWidget,
    setIsDrawerOpen,
    saveUserPreference,
    handleDrawerClose,
    handleDrawerSave,
    onLayoutChange,
    toggleWidgetSelection,
    handleSaveChanges,
    handleDashboardChange,
    resetLayout,
  };
};

export default ManageDashboardsHandler;
