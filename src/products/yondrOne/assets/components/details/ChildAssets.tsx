import { Box, Chip } from "@mui/material";
import CustomTable from "../../../../../components/table/CustomTable";
import ChildAssetsHandler from "../../handlers/details/ChildAssetsHandler";
import { useTranslation } from "react-i18next";
import { chips } from "../../../../../theme/palette";
import { ACTIVE } from "../../constants/AssetsConstants";

const ChildAssets = () => {
  const {
    assetsTableInfo,
    totalCount,
    paginationOptions,
    sorting,

    handleTableChanges,
  } = ChildAssetsHandler({ runEffects: true });
  const { t } = useTranslation(["common", "assetregister"]);

  const newColumn = {
    field: "status",
    headerName: t("status", { ns: ["assetregister"] }),
    headerClassName: "super-theme--header",
    minWidth: 200,
    sortable: true,
    filterable: false,
    disableColumnMenu: true,
    renderCell: (params: any) => (
      <Chip
        label={
          params?.value === ACTIVE
            ? t("statusActive", { ns: ["assetregister"] })
            : t("statusInactive", { ns: ["assetregister"] })
        }
        sx={{
          backgroundColor:
            params?.value === ACTIVE ? chips.successBg : chips.errorBg,
          color: params?.value === ACTIVE ? chips.successText : chips.errorText,
          "& .MuiChip-label": {
            color:
              params?.value === ACTIVE ? chips.successText : chips.errorText,
          },
        }}
      />
    ),
  };

  const updatedColumns = [...assetsTableInfo?.columns, newColumn];

  return (
    <Box
      component="div"
      sx={{ marginTop: "0px" }}
      className={
        assetsTableInfo?.data?.length === 0
          ? "detail-table No-data-table"
          : "detail-table"
      }
    >
      <CustomTable
        tableInfo={{
          ...assetsTableInfo,
          data: assetsTableInfo?.data,
          columns: updatedColumns,
          totalCount: totalCount,
          paginationOptions: paginationOptions,
          sortOptions: sorting,
          sort: true,
          tableType: "server",
          noDataMessage: t("noData", { ns: ["common"] }),
        }}
        handleTableChanges={handleTableChanges}
      />
    </Box>
  );
};
export default ChildAssets;
