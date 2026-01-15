import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    Button
} from "@mui/material";

const ConfirmButtonActionModal = ({ open,message,title, onCancel, onConfirm }: any) => {
    return (
        <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
            <DialogTitle>{title || "Confirm Button Action"}</DialogTitle>
            <DialogContent>
                <Typography>
                    {message}
                </Typography>
            </DialogContent>
            <DialogActions sx={{ display:"flex",flexDirection:"row", padding: "16px" }}>
                <Button
                    onClick={onCancel}
                    variant="outlined"
                    color="error"
                    sx={{
                        width: "100%"
                      }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={onConfirm}
                    variant="contained"
                    color="error"
                    sx={{
                        width: "100%"
                      }}
                >
                    Yes
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ConfirmButtonActionModal;