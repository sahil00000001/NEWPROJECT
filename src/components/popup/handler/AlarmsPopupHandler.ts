import { useState } from "react";
import { IPopupProps } from "../modal/AlarmsPopupInterface";
import { updateAlarmStatus } from "../providers/PopupProviders";
import { showToast } from "../../toast/Toast";
import { useTranslation } from "react-i18next";

const AlarmsPopupHandler = ({ onClose, setBgInactive }: any) => {
  const [popupData, setPopupData] = useState<IPopupProps | null>(null);
  const [diabledButton, setDiabledButton] = useState<boolean>(false);
  const { t } = useTranslation(["home", "common"]);
  const handleClose = () => {
    onClose();
  };

  const handleListItemClick = () => {
    onClose();
  };

  const handleStatusChange = (card: any) => {
    setDiabledButton(true);
    const payload = {
      alarmId: card?.id,
    };
    updateAlarmStatus(payload).then((res: any) => {
      if (res?.status === 200) {
        setBgInactive(card);
        showToast(t("UpdateMessage", { ns: ["common", "home"] }), "success");
        onClose();
        setDiabledButton(false);
      } else {
        setDiabledButton(false);
        showToast(res?.response.data, "error");
      }
    });
  };

  return {
    handleClose,
    handleListItemClick,
    popupData,
    setPopupData,
    handleStatusChange,
    diabledButton,
  };
};

export default AlarmsPopupHandler;
