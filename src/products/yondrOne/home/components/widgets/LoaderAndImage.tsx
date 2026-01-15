import { Box } from "@mui/material";
import { ICONS } from "../../../../../assets/Icons";
import { LoaderAndImageProps } from "../../model/HomeInterface";

const LoaderAndImage: React.FC<LoaderAndImageProps> = ({
  showLoader,
  showImage,
}) => {
  if (showLoader) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="300px"
        className="alarms-loader"
      >
        <img src={ICONS.LOADING_GIF} alt="loading-gif" />
      </Box>
    );
  }
  if (showImage) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="300px"
        className="no-alarms-data"
      >
        <img
          src={ICONS.NO_ALARMS}
          alt="No data found"
          style={{ width: "50%", height: "50%" }}
        />
      </Box>
    );
  }

  return null;
};

export default LoaderAndImage;
