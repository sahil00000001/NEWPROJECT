import { Alert, Box, Grid } from "@mui/material";
import { Key } from "react";
import CancelIcon from "@mui/icons-material/Cancel";

const ListView = ({ data }: any) => {
  return (
    <Box sx={{ width: "100%" }}>
      {data?.map((item: any, i: Key | null | undefined) => (
        <Alert
          key={i}
          variant="outlined"
          icon={!item.status && <CancelIcon />}
          severity={item.status ? "success" : "error"}
          sx={{ marginBottom: 1.5, borderRadius: "10px" }}
        >
          <Grid container spacing={2}>
            <Grid item xs={4} md={3} sx={{ fontWeight: "600" }}>
              {item.name}
            </Grid>
            <Grid item xs={8} md={9} className="telemetry-date">
              Last updated : {item.date}
            </Grid>
          </Grid>
        </Alert>
      ))}
    </Box>
  );
};

export default ListView;
