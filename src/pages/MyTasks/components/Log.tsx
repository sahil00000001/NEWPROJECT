import { Box, Typography, Stack, Avatar } from "@mui/material";
import logsHandler from "../handlers/logsHandler";
import {
  Person as PersonIcon,
  Warning as WarningIcon,
} from "@mui/icons-material";
import { FormattedDateTimeGrid } from "../../../components/DateDropDown/DateDropDown";

export default function Log({
  FieldName,
  query,
  id,
  initialFormData,
  Greyout,
}: any) {
  const { LogData } = logsHandler({
    FieldName,
    query,
    id,
    initialFormData,
  });

  return (
    <>
      {LogData?.length !== 0 && (
        <Box
          sx={{
            p: 2,
            background: "#f5f5f5",
            borderRadius: 4,
          }}
        >
          <Stack spacing={2}>
            {LogData?.map((log: any, index: number) => {
              const isSystem = log.createdBy?.toLowerCase() === "system";

              return (
                <Box
                  key={index}
                  sx={{
                    width: "100%",
                    display: "flex",
                    gap: 2,
                    alignItems: "flex-start",
                    opacity: Greyout ? 0.5 : 1,
                  }}
                >
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      bgcolor: isSystem ? "#fff3e0" : "#e3f2fd",
                    }}
                  >
                    {isSystem ? (
                      <WarningIcon sx={{ color: "#ed6c02", fontSize: 20 }} />
                    ) : (
                      <PersonIcon sx={{ color: "#1976d2", fontSize: 20 }} />
                    )}
                  </Avatar>

                  <Box sx={{ flex: 1 }}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                        {log.createdBy}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontSize: "0.75rem" }}
                      >
                        •{" "}
                        <FormattedDateTimeGrid
                          date={log.createdOn}
                          showTime={true}
                        />
                      </Typography>
                    </Box>

                    <Box
                      sx={
                        {
                          // p: 1.5,
                          // // bgcolor: isSystem ? "#fff3e0" : "#f5f5f5",
                          // borderRadius: 1,
                          // "& p": { margin: 0 },
                        }
                      }
                    >
                      <Typography variant="body2">{log.detail}</Typography>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Stack>
        </Box>
      )}
    </>
  );
}
