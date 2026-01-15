import { Box, colors, Paper } from "@mui/material";

// import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

const NoDataFound = () => {
  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        background: "#fff",
        boxShadow: "unset",
        border: "1px solid #f3f3f3",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          // minHeight: "400px",
        }}
      >
        {/* <Box
          sx={{
            width: 120,
            height: 120,
            borderRadius: "50%",
            bgcolor: "#fff",
            border: "3px solid #9ca3af",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: 3,
          }}
        >
          <ErrorOutlineIcon sx={{ fontSize: 60, color: "#9ca3af" }} />
        </Box> */}
        <div className="no-data">
          {" "}
          <img src={"/image/generic/no-data.svg"} alt="No Data" style={{ width: "50%" }} />
          <p
            style={{
              color: colors.grey[700],
              fontSize: "15x",
              textAlign: "center",
            }}
          >
            No Records Available
          </p>
        </div>
      </Box>
    </Paper>
  );
};

export default NoDataFound;
