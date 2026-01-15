import {
  Alert,
  Card,
  CardContent,
  CardHeader,
  IconButton,
  Modal,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ReactECharts from "echarts-for-react";
import { ViewLifeCycleGraphProps } from "../modal/AssetsInterface";
import { useTranslation } from "react-i18next";
import { Key } from "react";

const ViewLifeCycleGraph: React.FC<ViewLifeCycleGraphProps> = ({
  openView,
  handleClose,
  chartOption,
  validationWarnings,
}) => {
  const { t } = useTranslation(["common", "assetregister"]);
  return (
    <Modal
      open={openView}
      onClose={handleClose}
      aria-labelledby="parent-modal-title"
      aria-describedby="parent-modal-description"
    >
      <Card
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "75%",
          boxShadow: 3,
          pt: 2,
          px: 4,
          pb: 3,
        }}
      >
        <CardHeader
          className="widget-header"
          title={t("AssetLifeCycleGraph", { ns: ["common", "assetregister"] })}
          titleTypographyProps={{ fontWeight: 700 }}
          action={
            <IconButton aria-label="close" onClick={handleClose}>
              <CloseIcon />
            </IconButton>
          }
        />
        <CardContent
          sx={{
            height: "calc(100vh - 300px)",
            overflowY: "auto",
            p: 0,
            top: 30,
            position: "relative",
          }}
        >
          {validationWarnings && validationWarnings.length > 0 ? (
            <Alert icon={false} severity="error" variant="outlined">
              <ol style={{ margin: 0, paddingLeft: "1.2rem" }}>
                {validationWarnings?.map(
                  (err: any, idx: Key | null | undefined) => (
                    <li key={idx}>
                      <Typography variant="body2">{err}</Typography>
                    </li>
                  )
                )}
              </ol>
            </Alert>
          ) : null}

          {validationWarnings?.length === 0 ? (
            <ReactECharts option={chartOption} />
          ) : (
            <div style={{ textAlign: "center", marginTop: "2rem" }}>
              <img src={"/image/generic/no-alarms.svg"} alt="No Data" />
            </div>
          )}
        </CardContent>
      </Card>
    </Modal>
  );
};

export default ViewLifeCycleGraph;
