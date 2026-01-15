import { useState, useCallback } from "react";

interface RenderAssetsHandlerProps {
  name: string;
  assetTypeId: number;
  value: string[];
}

const RenderAssetsHandler = ({
  value = [],
}: RenderAssetsHandlerProps) => {
  const [open, setOpen] = useState(false);

  const handleClickOpen = useCallback(() => {
    if (value) {
      setOpen(true);
    }
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  return {
    open,
    handleClickOpen,
    handleClose,
  };
};

export default RenderAssetsHandler;
