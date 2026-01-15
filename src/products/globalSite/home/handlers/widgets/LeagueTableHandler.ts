import { useEffect, useState, useMemo } from "react";
import { SelectChangeEvent } from "@mui/material";
import { TableEntry } from "../../model/HomeInterface";
import SignalRHandlers from "../../components/widgets/SingalHandler";

const LeagueTableHandler = () => {
  const type = "LeagueTable";

  const [tableData, setTableData] = useState<TableEntry[]>([]);
  const [selectedCategory, setSelectedCategory] =
    useState<string>("Maintenance");
  const [LoaderLeagueTable, setLoaderLeagueTable] = useState<boolean>(true);
  const [noData, setNoData] = useState(false);

  const payload = useMemo(
    () => ({ type: selectedCategory }),
    [selectedCategory]
  );

  const { data, handleSignalRPayload } = SignalRHandlers({ type, payload });

  useEffect(() => {
    setLoaderLeagueTable(true);
    handleSignalRPayload({ type: selectedCategory });
  }, [selectedCategory]);

  useEffect(() => {
    if (!data) return;

    if (data?.LeagueTable !== null && data?.LeagueTable !== undefined) {
      setTableData(data?.LeagueTable);
      setLoaderLeagueTable(false);
      setNoData(false);
    } else if (data?.LeagueTable === null) {
      setLoaderLeagueTable(false);
      setNoData(true);
    }
  }, [data]);

  const handleCategoryChange = (event: SelectChangeEvent<string>) => {
    setLoaderLeagueTable(true);
    setSelectedCategory(event.target.value);
  };

  return {
    LoaderLeagueTable,
    tableData,
    selectedCategory,
    noData,
    handleCategoryChange,
  };
};

export default LeagueTableHandler;
