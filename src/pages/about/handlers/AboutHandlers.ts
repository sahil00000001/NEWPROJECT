import { useState } from "react";
import { AboutList } from "../providers/AboutProviders";

const AboutHandler = () => {
  const [selected, setSelected] = useState(false);
  const [data, setData] = useState<any>(null);
  const [isFetched, setIsFetched] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const handleAdd = (open: boolean) => () => {
    fetchData();
    setDrawerOpen(open);
  };

  const fetchData = async () => {
    setSelected(true);
    if (!isFetched) {
      try {
        const res = await AboutList();
        setData(res?.data);
        setIsFetched(true);
        if (res?.data) {
          setSelected(true);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    } else {
      setSelected(true);
    }
  };
  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    const day = String(date?.getDate()).padStart(2, "0");
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const handleClickOpen = () => {
    fetchData();
  };
  const handleClickClose = () => {
    setSelected(false);
  };

  return {
    data,
    selected,
    handleClickOpen,
    formatDate,
    handleClickClose,
    setDrawerOpen,
    drawerOpen,
    handleAdd,
  };
};

export default AboutHandler;
