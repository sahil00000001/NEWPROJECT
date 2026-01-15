import { useEffect, useState } from "react";
import { GetLogs } from "../providers/TicketsProvider";
import { GridColDef } from "@mui/x-data-grid";
import { LogDataItem } from "../model/TicketsInterface";
import { useDispatch, useSelector } from "react-redux";
import { setRefreshLog } from "../redux/TicketsRedux";

const logsHandler = ({ FieldName, query, id, initialFormData }: any) => {
  const [LogData, setLogData] = useState<LogDataItem[]>();
  const refreshLog = useSelector(
    (store: any) => store.TicketsState?.RefreshLog
  );
  const dispatch = useDispatch();

  const getLogs = () => {
    const payload = {
      ID: id,
      FieldName: FieldName,
      query: query,
    };

    GetLogs(payload)
      .then((res) => {
        setLogData(
          res?.data.sort((a: any, b: any) => {
            return (
              new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime()
            );
          })
        );
        dispatch(setRefreshLog(false));
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const columns: GridColDef<any>[] = [
    {
      field: "createdBy",
      headerName: "Creator",
      width: 150,
      flex: 1,
      headerClassName: "super-theme--header",
    },
    {
      field: "createdOn",
      headerName: "Date",
      width: 150,
      flex: 1,
      headerClassName: "super-theme--header",
    },
    {
      field: "detail",
      headerName: "Details",
      width: 150,
      flex: 1,
      headerClassName: "super-theme--header",
    },
  ];

  const tableInfo: any = {
    data: LogData,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 10,
    },
    checkBox: false,
    actions: true,
    actionsType: {},
    search: false,
    filters: true,
    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
  };

  useEffect(() => {
    getLogs();
  }, [initialFormData]);
  useEffect(() => {
    if (refreshLog) {
      getLogs();
    }
  }, [refreshLog]);
  return { getLogs, LogData, tableInfo };
};

export default logsHandler;
