import { useState, useEffect } from "react";
import SignalRHandlers from "../../components/widgets/SingalHandler";

export default function NotificationsHandler() {
  const type = "Feed";
  const { data } = SignalRHandlers({ type });
  const [loader, setLoader] = useState<boolean>(true);
  const [feeds, setFeeds] = useState<any[]>([]);
  const [noData, setNoData] = useState<boolean>(false);

  useEffect(() => {
    if (data?.Feed) {
      setLoader(false);
      setFeeds(data?.Feed);
      setNoData(false);
    } else if (data?.Feed === null && data?.Feed === undefined) {
      setLoader(false);
      setNoData(true);
    }
  }, [data]);

  return { feeds, loader, noData };
}
