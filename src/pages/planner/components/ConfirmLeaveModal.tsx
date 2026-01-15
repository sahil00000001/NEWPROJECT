import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    Button
} from "@mui/material";

const ConfirmLeaveModal = ({ open, onCancel, onConfirm }: any) => {
    return (
        <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
            <DialogTitle>Leave Planner?</DialogTitle>
            <DialogContent>
                <Typography>
                    You are getting out of the Planner screen. All your data will be lost. Are you sure?
                </Typography>
            </DialogContent>
            <DialogActions sx={{ justifyContent: "space-between", padding: "16px" }}>
                <Button
                    onClick={onCancel}
                    variant="outlined"
                    color="error"
                >
                    Cancel
                </Button>
                <Button
                    onClick={onConfirm}
                    variant="contained"
                    color="error"
                >
                    Yes
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ConfirmLeaveModal;