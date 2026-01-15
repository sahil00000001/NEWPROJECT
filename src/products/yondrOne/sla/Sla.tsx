import { useTranslation } from "react-i18next";
import { chips, palette } from "../../../theme/palette";
import {
  Box,
  Button,
  Card,
  Chip,
  Container,
  Drawer,
  Typography,
  styled,
} from "@mui/material";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import { useSlasStyles } from "./SlasStyles";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import SlassForm from "./components/SlasForm";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import SlasHandler from "./handlers/SlasHandler";
import { YES, TestId } from "./constants/FormConstants";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";

const Slas: React.FC<any> = () => {
  const { t } = useTranslation(["TicketsSLA", "common"]);

  const colors = palette();
  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "45%",
      borderRadius: "8px",
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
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
    hasSlasPermission,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    getSlasList,
    setDrawerOpen,
  } = SlasHandler();
  const classes = useSlasStyles();

  tableInfo.data = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {hasSlasPermission.Edit && (
          <CircularActionButton
            icon={EditIcon}
            onClick={() => handleEdit(row)}
          />
        )}
        <CircularActionButton
          icon={DeleteIcon}
          onClick={() => handleDelete(row)}
        />
      </Box>
    ),
  }));

  tableInfo.columns = [
    ...tableInfo.columns,
    {
      field: "riskBased",
      headerName: t("Risk Based", { ns: ["TicketsSLA"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 100,
      renderCell: (params: any) => (
        <CustomTooltip
          value={t(`${params?.value === YES ? "Yes" : "No"}`, {
            ns: ["assetregister"],
          })}
          isText={false}
        >
          <Chip
            label={t(`${params?.value === YES ? "Yes" : "No"}`, {
              ns: ["assetregister"],
            })}
            sx={{
              backgroundColor:
                params?.value === YES ? chips.successBg : chips.errorBg,
              color:
                params?.value === YES ? chips.successText : chips.errorText,
              "& .MuiChip-label": {
                color:
                  params?.value === YES ? chips.successText : chips.errorText,
              },
            }}
          />
        </CustomTooltip>
      ),
    },
    {
      field: "status",
      headerName: t("Status", { ns: ["TicketsSLA"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 100,
      renderCell: (params: any) => (
        <CustomTooltip
          value={t(`${params?.value === YES ? "Yes" : "No"}`, {
            ns: ["assetregister"],
          })}
          isText={false}
        >
          <Chip
            label={t(`${params?.value === YES ? "Yes" : "No"}`, {
              ns: ["assetregister"],
            })}
            sx={{
              backgroundColor:
                params?.value === YES ? chips.successBg : chips.errorBg,
              color:
                params?.value === YES ? chips.successText : chips.errorText,
              "& .MuiChip-label": {
                color:
                  params?.value === YES ? chips.successText : chips.errorText,
              },
            }}
          />
        </CustomTooltip>
      ),
    },
    ...(hasSlasPermission.Edit || hasSlasPermission.Delete
      ? [
          {
            field: "actions",
            headerName: t("actions", { ns: ["common"] }),
            headerClassName: "super-theme--header",

            filterable: false,
            sortable: false,
            disableColumnMenu: true,
            flex: 1,
            resizable: false,
            renderCell: (params: any) => params.value,
          },
        ]
      : [
          {
            field: "actions",
            headerName: t("actions", { ns: ["common"] }),
            headerClassName: "super-theme--header",

            filterable: false,
            sortable: false,
            disableColumnMenu: true,
            flex: 1,
            resizable: false,
            renderCell: (params: any) => params.value,
          },
        ]),
  ];
  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100%",
          minWidth: "100%",
          paddingTop: "15px",
        }}
      >
        <div
          className="site-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography
              className="title"
              sx={{
                color: colors.common.main,
              }}
            >
              {t("slas", { ns: ["ticketSLAs"] })}
            </Typography>
            {hasSlasPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                data-testId={TestId.addNewSlas}
                onClick={() => handleAdd(true)}
                sx={{
                  display: "none",
                  alignItems: "center",
                  borderRadius: "10px",
                  color: colors.common.white,
                  backgroundColor: colors.orange.main,
                  "&:hover": {
                    backgroundColor: colors.orange.main,
                  },
                  "@media (max-width: 600px)": {
                    fontSize: "12px",
                    padding: "5px 10px",
                  },
                  textTransform: "capitalize",
                }}
              >
                {t("addNewSlas", { ns: ["Slass"] })}
              </Button>
            )}
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable tableInfo={tableInfo} />
            </Box>
          </Card>
        </div>
      </Container>

      <DeleteConfirmationPopup
        open={deleteDialogOpen}
        dialogCancelContent={dialogDeleteContent}
        handleCancel={() => setDeleteDialogOpen(false)}
        handleClose={handleDeleteSite}
        data={selectedRow?.name}
      />
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >
        <SlassForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getSlasList()}
        />
      </CustomDrawer>
    </>
  );
};

export default Slas;