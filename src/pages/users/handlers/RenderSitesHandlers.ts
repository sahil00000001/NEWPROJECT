import { useState } from "react";

const RenderSitesHandlers = ({ value }: any) => {
  const [open, setOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const filteredItems = value?.filter((item: string) =>
    item.trim().toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return {
    open,
    filteredItems,
    searchTerm,
    handleClickOpen,
    setOpen,
    setSearchTerm,
    handleClose,
  };
};

export default RenderSitesHandlers;
