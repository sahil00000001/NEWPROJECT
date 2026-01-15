import { Button } from "@mui/material";

const DrawerButton = ({ top, tittle, setIsOpenModal, getlistings }: any) => {
  return (
    <>
      {" "}
      {/* <Button
        variant="outlined"
        color="warning"
        onClick={() => setIsOpenModal(true)}
        sx={{
          mt: -2,
          mr: -4,
          position: "fixed",
          top: { top },
          right: 32,
          zIndex: 1000,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textTransform: "none",
          fontWeight: "bold",
          lineHeight: 1,
          padding: "4px 18px",
          minWidth: "auto",
          borderColor: isActiveTabInRange(activeTab)
            ? currentTheme.text
            : "transparent",
          backgroundColor: isActiveTabInRange(activeTab)
            ? currentTheme.activeBGcolor
            : currentTheme.background,
          color: isActiveTabInRange(activeTab)
            ? currentTheme.text
            : colors.grey[500],
          "&:hover": {
            backgroundColor: isActiveTabInRange(activeTab)
              ? currentTheme.activeBGcolor
              : currentTheme.background,
            borderColor: isActiveTabInRange(activeTab)
              ? currentTheme.text
              : "transparent",
          },

          ".rotated-text": {
            transform: "rotate(-90deg)",
            whiteSpace: "nowrap",
            transformOrigin: "center",
            height: "100px",
            width: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          },
        }}
      >
        <span className="rotated-text">{tittle}</span>
      </Button> */}
      <Button
        variant="outlined"
        color="warning"
        onClick={() => {
          getlistings();
          setIsOpenModal();
        }}
        sx={top}
      >
        <span className="rotated-text">{tittle}</span>
      </Button>
    </>
  );
};

export default DrawerButton;
