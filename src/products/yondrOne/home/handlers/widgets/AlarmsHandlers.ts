import { useEffect, useState, useMemo } from "react";
import { IAlarms } from "../../model/HomeInterface";
import { useTranslation } from "react-i18next";
import i18n from "../../../../../core/i18n/i18n";
import { palette } from "../../../../../theme/palette";

import { useSelector } from "react-redux";
import WidgetsSignalRConnection from "../WidgetsSignalRConnection";

const AlarmsHandler = () => {
  const type = "Alarm";
  const defaultSite = useSelector((store: any) => store.appState);
  const { data } = WidgetsSignalRConnection({ type });
  const { t } = useTranslation(["common", "home"]);
  const colors = palette();
  const [alarmsData, setAlarmsData] = useState<IAlarms[]>([]);
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [showImage, setShowImage] = useState<boolean>(false);
  const [popupData, setPopupData] = useState<IAlarms[]>([]);
  const [bgInactive, setBgInactive] = useState();
  const [open, setOpen] = useState(false);

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["common", "home"] }),
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: false,
        children: [],
      },
    ],
    [t, i18n.language]
  );
  useEffect(() => {
    if (data?.Alarm === undefined) {
      setShowLoader(true);
      setShowImage(false);
    } else if (data?.Alarm?.length === 0) {
      setShowLoader(false);
      setShowImage(true);
    } else {
      setShowLoader(false);
      setShowImage(false);
      setAlarmsData(data?.Alarm);
    }
  }, [data]);
  const handleClickOpen = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };
  const handleAcknowledgePopup = (data: IAlarms[]) => {
    setPopupData(data);
    setOpen(true);
  };

  const cardBackgroundColor = (card: IAlarms) => {
    if (!card.isActive && !card.isAcknowledged && card.alarmEventLog === null) {
      return colors.common.white;
    } else if (
      !card.isActive &&
      !card.isAcknowledged &&
      card.alarmEventLog !== null
    ) {
      return colors.success.lighter;
    } else if (
      card.isActive &&
      card.isAcknowledged &&
      card.alarmEventLog !== null
    ) {
      return colors.alarms.acknowledged;
    } else if (card.isActive && !card.isAcknowledged && card.alarmEventLog) {
      return colors.alarms.activeBackground;
    } else {
      return colors.common.white;
    }
  };
  const cardBorderColor = (card: IAlarms) => {
    if (!card.isActive && !card.isAcknowledged && card.alarmEventLog === null) {
      return colors.common.white;
    } else if (
      !card.isActive &&
      !card.isAcknowledged &&
      card.alarmEventLog !== null
    ) {
      return colors.success.lighter;
    } else if (
      card.isActive &&
      card.isAcknowledged &&
      card.alarmEventLog !== null
    ) {
      return colors.alarms.acknowledgedBorder;
    } else if (
      card.isActive &&
      !card.isAcknowledged &&
      card.alarmEventLog !== null
    ) {
      return colors.alarms.activeBackground;
    } else {
      return colors.common.white;
    }
  };

  const textColor = (card: IAlarms) => {
    if (card.isActive && !card.isAcknowledged && card.alarmEventLog) {
      return colors.common.white;
    } else if (card.isActive && card.isAcknowledged && card.alarmEventLog) {
      return colors.common.black;
    } else if (!card.isActive && !card.isAcknowledged && !card.alarmEventLog) {
      return colors.common.black;
    } else {
      return colors.common.black;
    }
  };
  const dateColor = (card: IAlarms) => {
    if (!card.isActive && !card.isAcknowledged && card.alarmEventLog === null) {
      return colors.secondary.lighter;
    } else if (card.isActive && card.isAcknowledged && card.alarmEventLog) {
      return colors.secondary.lighter;
    } else if (!card.isActive && !card.isAcknowledged && !card.alarmEventLog) {
      return colors.secondary.lighter;
    } else {
      return colors.secondary.lighter;
    }
  };

  const memoizedAlarmsData = useMemo(() => alarmsData, [alarmsData]);

  return {
    textColor,
    dateColor,
    cardBackgroundColor,
    cardBorderColor,
    handleClose,
    showLoader,
    memoizedAlarmsData,
    handleClickOpen,
    open,
    popupData,
    handleAcknowledgePopup,
    breadcrumbs,
    showImage,
    setBgInactive,
    bgInactive,
  };
};

export default AlarmsHandler;
