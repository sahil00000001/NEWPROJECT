import React from "react";
import { useTranslation } from "react-i18next";
import { Container, Typography, Card, Box } from "@mui/material";
import LinkIcon from "@mui/icons-material/Link";
import Link from "@mui/material/Link";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs.tsx";
import CustomTable from "../../../components/table/CustomTable.tsx";
import HelpHandler from "./handlers/HelpHandler.ts";
import { palette } from "../../../theme/palette.ts";
import CustomTooltip from "../../../components/Tooltip/portalTooltip.tsx";
import { useNavigate } from "react-router-dom";

const Documents: React.FC = () => {
  const { t } = useTranslation(["helps"]);
  const { helpTableInfo, breadcrumbs, hasHelpPermission } = HelpHandler();
  const colors = palette();
  const Navigate = useNavigate();
  if (!hasHelpPermission.view) {
    Navigate("/unauthorized");
  }
  helpTableInfo.columns = [
    ...helpTableInfo?.columns,
    {
      field: "where",
      headerName: t("DocumentLink", { ns: ["helps"] }),
      headerClassName: "super-theme--header",
      width: 100,
      filterable: false,
      sortable: false,
      disableColumnMenu: true,
      flex: 2,
      resizable: false,
      renderCell: (params) => (
        <div style={{ width: "100%", display: "flex", alignItems: "center" }}>
          <CustomTooltip value={t("View Document")} alwaysShow>
            <Link
              href={params.value}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: "flex",
                alignItems: "center",
                color: colors.common.main,
                "&:hover": {
                  color: colors.common.black,
                },
              }}
            >
              <LinkIcon />
            </Link>
          </CustomTooltip>
        </div>
      ),
    },
  ];

  return (
    <Container
      component="div"
      sx={{
        backgroundColor: "#f5f5f5",
        height: "100vh",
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
        <div className="">
          <Typography
            className="title"
            sx={{
              color: colors.common.main,
              marginBottom: "10px",
            }}
          >
            {t("Help", { ns: "helps" })}
          </Typography>
        </div>
        <CustomSeparator data={breadcrumbs} />
        <Card>
          <Box>
            <CustomTable tableInfo={helpTableInfo} />
          </Box>
        </Card>
      </div>
    </Container>
  );
};

export default Documents;
