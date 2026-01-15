import { useEffect, useState } from "react";
import {
  GetTicketkAttachments,
  getTicketTimelineData,
  getAttendedAssetsList,
  TicketLogList,
  getUnAttendedAssetsList,
} from "../providers/TicketsProvider";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/Store";
import { Ticket } from "../model/TicketsInterface";

interface Column<T = any> {
  key: keyof T;
  label: string;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  align?: "left" | "center" | "right";
  wordBreak?: "normal" | "break-all" | "break-word" | "keep-all";
  render?: (value: any, row: T, index: number) => React.ReactNode;
}
interface LogEntry {
  createdBy: string;
  createdOn: string;
  detail: string;
}
interface ChildTicket {
  requestType: string;
  childTicketTitle: string;
  relationCreatedDate: string;
  relationCreatedBy: string;
  childTicketStatus: string;
}
const ActivityTabHandler = ({ ticketId }: any) => {
  const [logList, setLogList] = useState<any[]>([]);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [timelineData, setTimelineData] = useState<Ticket[]>([]);
  const [attendedAssetsList, setAttendedAssetsList] = useState<any[]>([]);
  const [unAttendedAssetsList, setUnAttendedAssetsList] = useState<any[]>([]);
  const [isAttendedAssetsDrawerOpen, setIsAttendedAssetsDrawerOpen] =
    useState<boolean>(false);
  const [isUnAttendedAssetsDrawerOpen, setIsUnAttendedAssetsDrawerOpen] =
    useState<boolean>(false);
  const [childData, setChildData] = useState<ChildTicket[]>([]);
  const currencySymbol = useSelector(
    (store: RootState) => store.appState.currencySymbol
  );

  useEffect(() => {
    getAttachmentsList(ticketId);
    getTicketTimeline(ticketId);
  }, []);
  const getTicketlogList = (taskid: number) => {
    TicketLogList(taskid).then((res: any) => {
      if (res?.data?.length > 0) {
        setLogList((prevLogList) => {
          const existingIndex = prevLogList.findIndex(
            (item) => item.taskId === taskid
          );
          if (existingIndex !== -1) {
            const updatedLogList = [...prevLogList];
            updatedLogList[existingIndex] = {
              taskId: taskid,
              data: res.data,
            };
            return updatedLogList;
          } else {
            return [...prevLogList, { taskId: taskid, data: res.data }];
          }
        });
      } else {
        // Optional: if no data, remove or clear that taskId's data
        setLogList((prevLogList) =>
          prevLogList.filter((item) => item.taskId !== taskid)
        );
      }
    });
  };

  const getAttachmentsList = (taskid: number) => {
    GetTicketkAttachments(taskid).then((res: any) => {
      if (res?.data?.length > 0) {
        setAttachments(res?.data);
      } else {
        setAttachments([]);
      }
    });
  };

  const handleAttendedDrawerOpen = (openDrawer: boolean, ticketId?: number) => {
    setIsAttendedAssetsDrawerOpen(openDrawer);

    if (openDrawer && attendedAssetsList.length === 0 && ticketId) {
      fetchAttendedAssetsList(ticketId);
    }
  };
  const handleUnAttendedDrawerOpen = (
    openDrawer: boolean,
    ticketId?: number
  ) => {
    setIsUnAttendedAssetsDrawerOpen(openDrawer);

    if (openDrawer && unAttendedAssetsList.length === 0 && ticketId) {
      fetchUnAttendedAssetsList(ticketId);
    }
  };

  const fetchAttendedAssetsList = (ticketId: number) => {
    const payload = {
      ticketId: ticketId,
    };
    getAttendedAssetsList(payload).then((res: any) => {
      if (res?.data) {
        setAttendedAssetsList(res?.data);
      }
    });
  };

  const fetchUnAttendedAssetsList = (ticketId: number) => {
    const payload = {
      ticketId: ticketId,
    };
    getUnAttendedAssetsList(payload).then((res: any) => {
      if (res?.data) {
        setUnAttendedAssetsList(res?.data);
      }
    });
  };

  const getTicketTimeline = (ticketId: number) => {
    getTicketTimelineData(ticketId).then((res: any) => {
      if (res?.data) {
        setChildData(res?.data.childTickets || []);
        const pendingTasks = res?.data.taskHistory.filter(
          (task: { taskStatus: string }) => task.taskStatus !== "Completed"
        );
        const completedTasks = res?.data.taskHistory.filter(
          (task: { taskStatus: string }) => task.taskStatus === "Completed"
        );

        const data = [...pendingTasks, ...completedTasks];

        setTimelineData(data);
      } else {
        setTimelineData([]);
      }
    });
  };

  const logsColumns: Column<LogEntry>[] = [
    {
      key: "createdBy",
      label: "Creator",
      width: "auto",
      align: "left",
    },
    {
      key: "createdOn",
      label: "Date",
      width: "auto",
      align: "left",
    },
    {
      key: "detail",
      label: "Details",
      width: "auto",
      align: "left",
      wordBreak: "break-word",
    },
  ];
  const costsColumns: Column<any>[] = [
    {
      key: "purchaseOrder",
      label: "PO Number",
      width: "auto",
      align: "left",
    },
    {
      key: "detail",
      label: "Detail",
      width: "auto",
      align: "left",
    },
    {
      key: "additionalCost",
      label: "Cost",
      width: "auto",
      align: "left",
      wordBreak: "break-word",
    },
    {
      key: "createdBy",
      label: "Creator",
      width: "auto",
      align: "left",
      wordBreak: "break-word",
    },
  ];

  const attachmentsColumns: Column<any>[] = [
    {
      key: "fileName",
      label: "File Name",
      width: "auto",
      align: "left",
    },
    {
      key: "createdAt",
      label: "Created At",
      width: "auto",
      align: "left",
      wordBreak: "break-word",
    },
    {
      key: "createdBy",
      label: "Created By",
      width: "auto",
      align: "left",
      wordBreak: "break-word",
    },
  ];
  return {
    currencySymbol,
    logList,
    logsColumns,
    costsColumns,
    attachmentsColumns,
    attendedAssetsList,
    unAttendedAssetsList,
    handleAttendedDrawerOpen,
    isAttendedAssetsDrawerOpen,
    handleUnAttendedDrawerOpen,
    isUnAttendedAssetsDrawerOpen,
    attachments,
    getTicketlogList,
    timelineData,
    childData,
  };
};

export default ActivityTabHandler;
