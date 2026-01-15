import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import {
  Typography,
  Box,
  Drawer,
  TableContainer,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
  Tooltip,
} from "@mui/material";

const TableView = ({ data }: { data: any[] }) => {
  if (!data || data.length === 0) return null;

  // Only show name and frequency columns
  const columns = [
    { key: "name", label: "Task Name" },
    { key: "frequency", label: "Frequency" },
  ];

  const truncateText = (text: string, maxLength: number = 30) => {
    if (!text || text === null || text === undefined) return "-";
    return text.length > maxLength
      ? text.substring(0, maxLength) + "..."
      : text;
  };

  return (
    <TableContainer component={Paper} elevation={1}>
      <Table>
        <TableHead>
          <TableRow>
            {columns.map((col, index) => (
              <TableCell
                key={index}
                sx={{ fontWeight: "bold", backgroundColor: "#e0e0e0" }}
              >
                {col.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {data.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {columns.map((col, colIndex) => (
                <TableCell key={colIndex}>
                  <Tooltip title={row[col.key] || "-"} arrow>
                    <Typography
                      sx={{
                        maxWidth: "200px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        cursor: "help",
                      }}
                    >
                      {truncateText(row[col.key], 30)}
                    </Typography>
                  </Tooltip>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

const DrawerTab = ({ isOpenModal, setIsOpenModal, Tiitle, option }: any) => {
  const assetDetails = option;
  return (
    <>
      {" "}
      <Drawer
        anchor="right"
        open={isOpenModal}
        onClose={() => setIsOpenModal(false)}
        sx={{
          "& .MuiDrawer-paper": {
            width: "30%",
            backgroundColor: "#fff",
            padding: "20px",
          },
        }}
      >
        {/* <AssetList /> */}
        <Box sx={{ height: "100%", mt: 7 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
              pb: 1,
              borderBottom: "1px solid #e0e0e0",
            }}
          >
            <Typography variant="h6">{Tiitle}</Typography>
            <IconButton onClick={() => setIsOpenModal(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
          <TableView data={assetDetails} />
        </Box>
      </Drawer>
    </>
  );
};

export default DrawerTab;
