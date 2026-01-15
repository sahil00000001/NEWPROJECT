import Box from "@mui/material/Box";
import TaskAttachmentHandler from "../handlers/TaskAttachmentHandler";
import {
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";

const TaskAttachments = ({ taskId  }: any) => {
  const { mode } = useThemeContext();
  const colors = palette();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  const { taskAttach, handleRemoveFile, handleDownload, downloadingFiles } =
    TaskAttachmentHandler({
      taskId,
    });

  return (
    <>
      {taskAttach?.length > 0 && (
        <Paper
          elevation={1}
          sx={{
            mt: 2,
            maxHeight: 300,
            border: "1px solid rgba(0, 0, 0, 0.12)",
            borderRadius: 2,
          }}
        >
          <List dense>
            {taskAttach.map((file: any, index: number) => (
              <Box
                sx={{
                  cursor: "pointer",
                  "&:hover": {
                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                  },
                }}
                key={index}
              >
                {index > 0 && <Divider />}
                <ListItem
                  sx={{
                    py: 0.3,
                    ml: 1,
                  }}
                  secondaryAction={
                    <>
                      <IconButton
                        edge="end"
                        onClick={() =>
                          handleDownload(file.filePath, file.fileName, file.id)
                        }
                        size="small"
                        sx={{ color: buttonTheme.background }}
                        disabled={downloadingFiles[file.id]}
                      >
                        {downloadingFiles[file.id] ? (
                          <CircularProgress size={20} color="inherit" />
                        ) : (
                          <DownloadIcon />
                        )}
                      </IconButton>
                       <IconButton
                        edge="end"
                        onClick={() => handleRemoveFile(file?.id)}
                        size="small"
                        sx={{ color: buttonTheme.background }}
                      >
                        <CloseIcon />
                      </IconButton>
                    </>
                  }
                >
                  <ListItemText
                    primary={
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          maxWidth: "300px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {file?.fileName}
                      </Typography>
                    }
                    secondary={file?.createdAt}
                  />
                </ListItem>
              </Box>
            ))}
          </List>
        </Paper>
      )}
    </>
  );
};

export default TaskAttachments;
