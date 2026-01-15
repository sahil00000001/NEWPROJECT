import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  Card,
  Container,
  Drawer,
  IconButton,
  Typography,
  styled,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import LaunchRoundedIcon from '@mui/icons-material/LaunchRounded';
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import "./FloorPlan.scss";
import { useFloorPlanStyles } from "./FloorPlanStyles";
import FloorPlanHandlers from "./handlers/FloorPlanHandlers";
import { TestId } from "./constants/FloorPlanConstants";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import FloorPlanForm from "./components/FloorPlanForm";
import { useMemo } from "react";
import { FormattedDateTimeGrid } from "../../../components/DateDropDown/DateDropDown";
import { palette } from "../../../theme/palette";
import ViewFloorPlan from "./components/ViewFloorPlan";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
import { useNavigate } from "react-router-dom";

const FloorPlan: React.FC<any> = () => {
  const { t } = useTranslation(["floorPlan", "common"]);
  const colors = palette();
  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "45%",
      top: "64px",
      borderRadius: "8px",
         height: "calc(100vh - 64px- 28px)", 
    maxHeight: "calc(100vh - 64px - 28px)",
    },
  }));

  const {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    disabled,
    hasFloorPlanPermission,
    viewFloorPlan,
    setViewFloorPlan,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteFloorPlan,
    handleAdd,
    handleEdit,
    getFloorPlanList,
    setDrawerOpen,
    handleFloorPlan,
    handleView,
  } = FloorPlanHandlers();
  const Navigate = useNavigate();
  if (!hasFloorPlanPermission.View) {
    Navigate("/unauthorized");
  }
  const classes = useFloorPlanStyles();

  const tableData = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <CircularActionButton
          icon={VisibilityIcon}
          onClick={() => handleView(row)}
        />
        {hasFloorPlanPermission.Edit && (
          <CircularActionButton
            icon={EditIcon}
            onClick={() => handleEdit(row)}
          />
        )}
        {hasFloorPlanPermission.Delete && (
          <CircularActionButton
            icon={DeleteIcon}
            onClick={() => handleDelete(row)}
          />
        )}
      </Box>
    ),
  }));

 // updated version:
const tableColumns = useMemo(() => {
  return [
    ...tableInfo.columns.map((column: any) => {
      if (column.field === "name") {
        return {
          ...column,
          renderCell: (params: any) => (
            <CustomTooltip value={params.value}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span
                   style={{
                    textWrap: "nowrap",
                    whiteSpace: "nowrap",
                     textOverflow: "ellipsis",
                    overflow: "hidden",
                           }}
                                 >
                     {params.value}
                </span>
              {params?.row?.id && (
                <IconButton 
                  size="small" 
                  onClick={() => handleFloorPlan(params.row.id)}
                  sx={{ marginLeft: 1, padding: '2px' }}
                >
                  <LaunchRoundedIcon sx={{ fontSize: "14px !important", color: colors.orange.main }} />
                </IconButton>
              )}
            </div>
            </CustomTooltip>
          ),
        };
      }
      return column;
    }),
    ...(hasFloorPlanPermission.Delete || hasFloorPlanPermission.Edit
      ? [
          {
            field: "createdOn",
            headerName: t("createdOn", { ns: ["floorPlan"] }),
            headerClassName: "super-theme--header",
            width: 170,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            resizable: true,
            renderCell: (params: any) => {
              if (params?.value === null) {
                return null;
              } else {
                return (
                  <FormattedDateTimeGrid date={params.value} showTime={true} />
                );
              }
            },
          },
          {
            field: "actions",
            headerName: t("actions", { ns: ["common"] }),
            headerClassName: "super-theme--header",
            minWidth: 150,
            filterable: false,
            sortable: false,
            disableColumnMenu: true,
            flex: 1,
            resizable: false,
            renderCell: (params: any) => params.value,
          },
        ]
      : []),
  ];
}, [tableInfo.columns, t, colors.orange.main, hasFloorPlanPermission.Delete, hasFloorPlanPermission.Edit]);
  return (
    <>
      <Container component="div" className={classes.floorplanContainer}>
        <div
          className="floorplan-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="title">
              {t("floorplans", { ns: ["floorPlan"] })}
            </Typography>
            {hasFloorPlanPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd(true)}
                className="addnewfloorplanbtn"
                data-testid={TestId.floorplanaddButton}
              >
                {t("addNewFloorPlan", { ns: ["floorPlan"] })}
              </Button>
            )}
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable
                tableInfo={{
                  ...tableInfo,
                  data: tableData,
                  columns: tableColumns,
                }}
              />
            </Box>
          </Card>
        </div>
      </Container>
      <DeleteConfirmationPopup
        open={deleteDialogOpen}
        dialogCancelContent={dialogDeleteContent}
        handleCancel={() => setDeleteDialogOpen(false)}
        handleClose={handleDeleteFloorPlan}
        data={selectedRow?.name}
        disabled={disabled}
      />
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
            // handleCancel();
          }
        }}
      >
        <FloorPlanForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getFloorPlanList()}
        />
      </CustomDrawer>
      {viewFloorPlan && (
        <ViewFloorPlan
          floorPlan={viewFloorPlan}
          onClose={() => setViewFloorPlan(null)}
        />
      )}
    </>
  );
};

export default FloorPlan;
