import CustomTable from "../../../../../components/table/CustomTable";
import { Box } from "@mui/material";
import dataPointsHandler from "../../handlers/details/DataPointsHandler";

const DataPoints = ({ assetId }: { assetId: number }) => {
  const { tableInfo } = dataPointsHandler(assetId);
  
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
          tableInfo?.current?.data?.length > 0
            ? "detail-table"
            : "detail-table  No-data-table"
        }
      >
        <CustomTable tableInfo={tableInfo.current} />
      </Box>
    </>
  );
};

export default DataPoints;
