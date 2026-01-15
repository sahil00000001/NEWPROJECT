import { useDispatch } from "react-redux";
import { closeAllMenus, resetSubMenuId } from "../../../app/redux/AppRedux";

const BreadcrumbsHandler = () => {
  const dispatch = useDispatch();
  const handleBreadcrumbClick = () => {
    dispatch(resetSubMenuId());
    dispatch(closeAllMenus());
  };

  return { handleBreadcrumbClick };
};

export default BreadcrumbsHandler;
