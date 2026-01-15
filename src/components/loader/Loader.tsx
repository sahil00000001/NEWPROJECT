import Backdrop from "@mui/material/Backdrop";
import CircularProgress from "@mui/material/CircularProgress";
import { palette } from "../../theme/palette";

const Loader = () => {
  const colors = palette();
  return (
    <div id="loader" >
      <Backdrop
        sx={{
          color: colors.common.white,
          zIndex: (theme: any) => theme.zIndex.drawer + 1,
        }}
        open={true}
      >
        <CircularProgress sx={{ color: colors.common.white }} />
      </Backdrop>
    </div>
  );
};
export default Loader;
