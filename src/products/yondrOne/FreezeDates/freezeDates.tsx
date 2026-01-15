import React, { useMemo } from "react";
import {
  Box,
  Button,
  Card,
  Container,
  Typography,
  Drawer,
  styled,
} from "@mui/material";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import DeleteIcon from "@mui/icons-material/Delete";
import { useTranslation } from "react-i18next";
import "../../../index.css";
import "./FreezeDates.scss";
import FreezeDatesHandler from "./handlers/FreezeDatesHandler";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import { usefreezeDateStyle } from "./FreezeDateStyles";
import { palette } from "../../../theme/palette";
import FreezeDateForm from "./components/FreezeDateForm";
import { FormattedDateTimeGrid } from "../../../components/DateDropDown/DateDropDown";
import { useNavigate } from "react-router-dom";

const FreezeDates: React.FC<any> = () => {
  const { t } = useTranslation(["common", "freezedates"]);
  const colors = palette();
  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "45%",
      top: "64px",
      height: "calc(100vh - 64px - 28px)",
      maxHeight: "calc(100vh - 64px - 28px)",
      borderRadius: "8px",
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
    },
  }));

  const {
    tableInfo,
    breadcrumbs,
    handleDelete,
    handleFreezeDateDelete,
    drawerOpen,
    hasFreezeDatePermission,
    deleteDialogOpen,
    dialogDeleteContent,
    setDeleteDialogOpen,
    getFreezeDateList,
    selectedRow,
    setDrawerOpen,
    initialValue,
    siteTimeZone,
    handleEdit,
    handleAdd,
  } = FreezeDatesHandler();
  const classes = usefreezeDateStyle();
 const Navigate = useNavigate();
  if (!hasFreezeDatePermission.View) {
    Navigate("/unauthorized");
  }
  tableInfo.data = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        {hasFreezeDatePermission.Edit && (
          <CircularActionButton
            icon={EditIcon}
            onClick={() => handleEdit(row)}
          />
        )}
        {hasFreezeDatePermission.Delete && (
          <CircularActionButton
            icon={DeleteIcon}
            onClick={() => handleDelete(row)}
          />
        )}
      </Box>
    ),
  }));

  tableInfo.columns = tableInfo?.columns.map((column: any) => {
    return column;
  });

  const tableColumns = useMemo(() => {
    return [
      ...tableInfo.columns.map((column: any) => {
        if (column.field === "name") {
          return {
            ...column,
            renderCell: (params: any) => params.value,
          };
        }
        return column;
      }),
      ...(hasFreezeDatePermission.Edit || hasFreezeDatePermission.Delete
        ? [
            {
              field: "startDate",
              headerName: t("StartDate", { ns: ["freezedates"] }),
              headerClassName: "super-theme--header",
              flex: 1,
              filterable: false,
              sortable: true,
              disableColumnMenu: true,
              width: 135,
              renderCell: (params: any) => {
                if (params?.value === null) {
                  return null;
                }
                return (
                  <FormattedDateTimeGrid
                    date={params.value}
                    showTime={false}
                    siteTimeZone={siteTimeZone}
                  />
                );
              },
            },
            {
              field: "endDate",
              headerName: t("EndDate", { ns: ["freezedates"] }),
              headerClassName: "super-theme--header",
              flex: 1,
              filterable: false,
              sortable: true,
              disableColumnMenu: true,
              width: 130,
              renderCell: (params: any) => {
                if (params?.value === null) {
                  return null;
                }
                return (
                  <FormattedDateTimeGrid
                    date={params.value}
                    showTime={false}
                    siteTimeZone={siteTimeZone}
                  />
                );
              },
            },
            {
              field: "actions",
              headerName: t("actions", { ns: ["common"] }),
              headerClassName: "super-theme--header",
              minWidth: 100,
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
  }, [tableInfo.columns, t]);

  return (
    <>
      <Container component="div" className={classes.freezeDateContainer}>
        <div className="site-container">
          <div className="inner-container">
            <Typography className="title">
              {t("freezeDates", { ns: ["freezedates"] })}
            </Typography>
            {hasFreezeDatePermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd(true)}
                sx={{
                  borderRadius: "10px",
                  color: colors.common.white,
                  backgroundColor: colors.orange.main,
                  "&:hover": {
                    backgroundColor: colors.orange.main,
                  },
                  textTransform: "capitalize",
                }}
              >
                {t("addNewFreezeDate", { ns: ["freezedates"] })}
              </Button>
            )}
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.freezedatediv}>
            <Box component="div">
              <CustomTable
                tableInfo={{
                  ...tableInfo,
                  columns: tableColumns,
                }}
              />
            </Box>
          </Card>
        </div>
      </Container>
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >
        <FreezeDateForm
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getFreezeDateList()}
          defaultValues={initialValue}
        />
      </CustomDrawer>
      <DeleteConfirmationPopup
        open={deleteDialogOpen}
        dialogCancelContent={dialogDeleteContent}
        handleCancel={() => setDeleteDialogOpen(false)}
        handleClose={handleFreezeDateDelete}
        data={selectedRow?.reason}
      />
    </>
  );
};
export default FreezeDates;
