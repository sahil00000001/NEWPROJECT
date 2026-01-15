import { Box, IconButton, Typography } from "@mui/material";
import CustomTable from "../../../../../components/table/CustomTable";
import { useTranslation } from "react-i18next";
import LaunchRoundedIcon from "@mui/icons-material/LaunchRounded";
import AllTicketsHandler from "../../handlers/details/AllTicketsHandler";
import StatusChip from "../../../../../components/chips/TicketChip";
import CustomTooltip from "../../../../../components/Tooltip/portalTooltip";
import { palette } from "../../../../../theme/palette";
import { getformattedDateTime } from "../../../../../core/utilities/Misc";

const AllTickets = () => {
  const {
    assetsTableInfo,
    handleTableChanges,
    handleTicketDetails,
    defaultSite,
  } = AllTicketsHandler({
    runEffects: true,
  });
  const { t } = useTranslation(["common", "assetregister"]);
  const colors = palette();
  const ticketId = {
    field: "ticketId",
    headerName: t("Ticket Id", { ns: ["assetregister"] }),
    headerClassName: "super-theme--header",
    sortable: true,
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    renderCell: (params: any) => (
      <CustomTooltip value={params?.value}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <Typography
            className=""
            sx={{
              textWrap: "nowrap",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              overflow: "hidden",
            }}
          >
            {params?.value}
          </Typography>
          {params?.row?.ticketId && (
            <IconButton
              size="small"
              onClick={() => handleTicketDetails(params.row)}
              sx={{ marginLeft: 1, padding: "2px" }}
            >
              <LaunchRoundedIcon
                sx={{
                  fontSize: "14px !important",
                  color: colors.orange.main,
                }}
              />
            </IconButton>
          )}
        </div>
      </CustomTooltip>
    ),
  };

  const createdDate = {
    field: "createdDate",
    headerName: t("Created Date", { ns: ["assetregister"] }),
    headerClassName: "super-theme--header",
    sortable: true,
    width: 200,

    filterable: false,
    disableColumnMenu: true,
    renderCell: (params: any) => {
      if (params?.value === null) {
        return null;
      } else {
        return getformattedDateTime({
          date: params.value,
          showTime: false,
          defaultSite,
        });
      }
    },
  };

  const resolvedDate = {
    field: "resolvedDate",
    headerName: t("Resolved Date", { ns: ["assetregister"] }),
    headerClassName: "super-theme--header",
    sortable: true,
    width: 200,
    filterable: false,
    disableColumnMenu: true,
    renderCell: (params: any) => {
      if (params?.value === null) {
        return null;
      } else {
        return getformattedDateTime({
          date: params.value,
          showTime: false,
          defaultSite,
        });
      }
    },
  };

  const status = {
    field: "taskStatus",
    headerName: t("status", { ns: ["assetregister"] }),
    headerClassName: "super-theme--header",
    sortable: true,
    width: 100,
    filterable: false,
    disableColumnMenu: true,
    renderCell: (params: any) => {
      if (!params?.value) {
        return null;
      }
      return <StatusChip status={params.value} />;
    },
  };
  const updatedColumns = [
    ticketId,
    ...assetsTableInfo?.columns,
    createdDate,
    resolvedDate,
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
export default AllTickets;
