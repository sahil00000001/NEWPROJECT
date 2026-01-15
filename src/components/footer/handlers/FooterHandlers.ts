// FooterHandler.ts
import { useState, useMemo } from "react";

export default function FooterHandler() {
  // You can add any footer-specific logic here
  const [footerVisible, setFooterVisible] = useState(true);

  const currentYear = useMemo(() => {
    return new Date().getFullYear();
  }, []);

  // Generate footer text with current year
  const footerText = useMemo(() => {
    return `YONDR GROUP © ${currentYear}`;
  }, [currentYear]);

  const toggleFooter = () => {
    setFooterVisible(!footerVisible);
  };

  return {
    footerVisible,
    footerText,
    currentYear,
    toggleFooter,
  };
}