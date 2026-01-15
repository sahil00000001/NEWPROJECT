import { Box } from "@mui/material";
import CustomTable from "../../../../../components/table/CustomTable";
import PlannedTasksHandler from "../../handlers/details/PlannedTasksHandler";
import { useTranslation } from "react-i18next";
import { FormattedDateTimeGrid } from "../../../../../components/DateDropDown/DateDropDown";
import { BusinessCriticalChip } from "../../../../../components/chips/businessCriticalChip";
import { StatutoryChip } from "../../../../../components/chips/StatutoryChip";
import { StatusChip } from "../../../../../components/chips/StatusChip";

const PlannedTasks = () => {
  const { assetsTableInfo, handleTableChanges } = PlannedTasksHandler({
    runEffects: true,
  });
  const { t } = useTranslation(["common", "assetregister"]);

  const statutory = {
    field: "statutory",
    headerName: t("statutory", { ns: ["assetregister"] }),
    headerClassName: "super-theme--header",
    width: 100,
    flex: 1,
    sortable: true,
    filterable: false,
    disableColumnMenu: true,

    renderCell: (params: any) => {
      const isStatutory = params.value === true || params.value === "Statutory";
      return <StatutoryChip value={isStatutory} />;
    },
  };

  const businessCritical = {
    field: "businessCritical",
    headerName: t("businessCritical", { ns: ["assetregister"] }),
    headerClassName: "super-theme--header",
    width: 140,
    flex: 1.5,
    sortable: true,
    filterable: false,
    disableColumnMenu: true,

    renderCell: (params: any) => {
      const isCritical = params.value === "Critical";
      return <BusinessCriticalChip value={isCritical} />;
    },
  };
  const plannedStart = {
    field: "plannedStart",
    headerName: t("plannedStart", { ns: ["assetregister"] }),
    headerClassName: "super-theme--header",
    sortable: true,
    width: 100,
    flex: 1.2,
    filterable: false,
    disableColumnMenu: true,
    renderCell: (params: any) => {
      if (params?.value === null) {
        return null;
      } else {
        return <FormattedDateTimeGrid date={params.value} showTime={false} />;
      }
    },
  };

  const plannedEnd = {
    field: "plannedEnd",
    headerName: t("plannedEnd", { ns: ["assetregister"] }),
    headerClassName: "super-theme--header",
    sortable: true,
    flex: 1.2,
    filterable: false,
    disableColumnMenu: true,
    renderCell: (params: any) => {
      if (params?.value === null) {
        return null;
      } else {
        return <FormattedDateTimeGrid date={params.value} showTime={false} />;
      }
    },
  };

  const status = {
    field: "status",
    headerName: t("status", { ns: ["assetregister"] }),
    headerClassName: "super-theme--header",
    sortable: true,
    width: 90,
    flex: 0.8,
    filterable: false,
    disableColumnMenu: true,
    renderCell: (params: any) => {
      if (!params?.value) {
        return null;
      }
      return <StatusChip value={params.value} />;
    },
  };
  const updatedColumns = [
    ...assetsTableInfo?.columns,
    statutory,
    businessCritical,
    plannedStart,
    plannedEnd,
    status,
  ];

  return (
    <>
      <style>
        {`
        .custom-margin .MuiTextField-root {
          margin-left: 0 !important;
        }
      `}
      </style>
      <Box
        component="div"
        className={
          assetsTableInfo?.data?.length === 0
            ? "detail-table No-data-table"
            : "detail-table"
        }
        sx={{}}
      >
        <CustomTable
          tableInfo={{
            ...assetsTableInfo,
            columns: updatedColumns,
          }}
          handleTableChanges={handleTableChanges}
        />
      </Box>
    </>
  );
};
export default PlannedTasks;
