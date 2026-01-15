import "../Popup.scss";
import {
  CANCEL,
  DELETE,
  INFO,
  SUCCESS,
  WARNING,
} from "../contants/PopupContants";
const IconComponent = ({ type, sx }: { type: string; sx?: any }) => {
  switch (type) {
    case DELETE:
      return (
        <div className="delete-icon">
          <img
            src="/image/generic/Inbox cleanup-rafiki 1.svg"
            alt="Delete Icon"
            style={sx}
            className="delete-img"
          />
        </div>
      );
    case SUCCESS:
      return (
        <div>
          <img
            src="/image/generic/Success Img.svg"
            alt="Success Icon"
            style={sx}
            className="success-img"
          />
        </div>
      );
    case WARNING:
      return (
        <div className="delete-icon">
          <img
            src="/image/generic/Warning.svg"
            alt="Warning Icon"
            style={sx}
            className="warning-img"
          />
        </div>
      );
    case INFO:
      return (
        <div className="info-icon">
          <img
            src="/image/generic/Released Version.svg"
            alt="Info Icon"
            style={sx}
            className="info-img"
          />
        </div>
      );
    case CANCEL:
      return (
        <div className="cancel-icon">
          <img
            src="/image/generic/Warning-01.svg"
            alt="Cancel Icon"
            style={sx}
            className="cancel-img"
          />
        </div>
      );
    default:
      return null;
  }
};
export default IconComponent;
