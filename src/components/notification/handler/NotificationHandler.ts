import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../store/Store";
import {
  GetNotification,
  MarkAsReadNotification,
} from "../provider/NotificationProvider";
import { Notification } from "../model/constants";
import { setNotificationList } from "../../../app/redux/AppRedux";

const NotificationHandler = () => {
  const dispatch = useDispatch();
  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );
  const notification = useSelector(
    (store: RootState) => store.appState.notificationItems
  );
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [markNotifications, setMarkNotifications] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [page] = useState(1);
  const [rowsPerPage] = useState(10);
  const [loading, _setLoading] = useState(false);
  const [pendingMarkRead, setPendingMarkRead] = useState<Set<string>>(
    new Set()
  );
  const [notificationCount, setNotificationCount] = useState<number>(0);

  const getNotificationsList = () => {
    const payload = {
      SiteId: currentSiteId,
      PageNumber: page,
      PageSize: rowsPerPage,
      sortOrder: "asc",
    };
    GetNotification(payload, {
      showLoader: false,
      showToastOn404: false,
    })
      .then((res) => {
        if (res?.data) {
          const formattedNotifications = res.data.map(
            (notification: Notification) => ({
              ...notification,
              createDate: new Date(notification.createDate),
            })
          );
          dispatch(setNotificationList(formattedNotifications));
          setNotifications(formattedNotifications);

          const unreadIds = formattedNotifications
            .filter((n: Notification) => !n.isNotificationRead)
            .map((n: Notification) => n.id);
          setMarkNotifications(unreadIds);
          setNotificationCount(unreadIds.length);
        }
      })
      .catch((error) => {
        console.error("Error fetching notifications:", error);
      });
  };

  useEffect(() => {
    const formattedNotifications = notification.map(
      (notification: Notification) => ({
        ...notification,
        createDate: new Date(notification.createDate).toLocaleString(),
      })
    );
    setNotifications(formattedNotifications);

    const unreadIds = formattedNotifications
      .filter((n: Notification) => !n.isNotificationRead)
      .map((n: Notification) => n.id);
    setMarkNotifications(unreadIds);
    setNotificationCount(unreadIds.length);
  }, [notification]);

  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     getNotificationsList();
  //   }, 5 * 60 * 1000); // every 5 minutes

  //   return () => clearInterval(interval);
  // }, []);

  const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMarkAllAsRead = () => {
    if (markNotifications.length === 0) return;

    const notificationsToMark = [...markNotifications];
    
    setPendingMarkRead(new Set(notificationsToMark));
    const updatedNotifications = notifications.map((notification) =>
      notificationsToMark.includes(notification.id)
        ? { ...notification, isNotificationRead: true }
        : notification
    );
    setNotifications(updatedNotifications);
    setNotificationCount(0);
    setMarkNotifications([]);

    MarkAsReadNotification(notificationsToMark, {
      showLoader: false,
      showToastOn404: false,
    })
      .then((_res) => {
        getNotificationsList();
      })
      .catch((error) => {
        console.error("Error marking notifications as read:", error);
        setNotifications(notifications);
        const unreadIds = notifications
          .filter((n: Notification) => n && !n.isNotificationRead)
          .map((n: Notification) => n.id);
        setMarkNotifications(unreadIds);
        setNotificationCount(unreadIds.length);
      })
      .finally(() => {
        setPendingMarkRead(new Set());
      });
  };

  const handleMarkSingleNotificationRead = (notificationId: string) => {
    setPendingMarkRead((prev) => new Set([...prev, notificationId]));

    MarkAsReadNotification(notificationId, {
      showLoader: false,
      showToastOn404: false,
    })
      .then((_res) => {
        const updatedNotifications = notifications?.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isNotificationRead: true }
            : notification
        );
        setNotifications(updatedNotifications);
        setNotificationCount((prevCount) => Math.max(prevCount - 1, 0));

        setMarkNotifications((prev) =>
          prev.filter((id) => id !== notificationId)
        );
      })
      .catch((error) => {
        console.error(
          `Error marking notification ${notificationId} as read:`,
          error
        );
      })
      .finally(() => {
        setPendingMarkRead((prev) => {
          const next = new Set(prev);
          next.delete(notificationId);
          return next;
        });
      });
  };

  return {
    anchorEl,
    notifications,
    markNotifications,
    loading,
    pendingMarkRead,
    notificationCount,
    handleOpen,
    handleClose,
    handleMarkAllAsRead,
    handleMarkSingleNotificationRead,
  };
};

export default NotificationHandler;
