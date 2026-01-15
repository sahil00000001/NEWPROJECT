import { t } from "i18next";
import React from "react";

const SupportIllustration: React.FC = () => (
  <svg width="275" viewBox="0 0 380 300" xmlns="http://www.w3.org/2000/svg">
    <rect
      x="40"
      y="40"
      width="300"
      height="220"
      rx="50%"
      ry="50%"
      fill="#fff8f5"
    />
    <circle cx="70" cy="60" r="15" fill="#ffd9cc" />
    <circle cx="310" cy="240" r="20" fill="#ffd9cc" />
    <ellipse cx="190" cy="200" rx="80" ry="10" fill="#f0f0f0" opacity="0.5" />
    <rect x="170" y="120" width="40" height="60" rx="5" fill="#ff5722" />
    <circle cx="190" cy="100" r="20" fill="#ff8a65" />
    <rect x="160" y="180" width="20" height="40" fill="#ff8a65" />
    <rect x="200" y="180" width="20" height="40" fill="#ff8a65" />
    <path
      d="M160 100 C160 80, 220 80, 220 100"
      stroke="#333"
      strokeWidth="3"
      fill="transparent"
    />
    <rect x="155" y="100" width="10" height="20" rx="2" fill="#333" />
    <rect x="215" y="100" width="10" height="20" rx="2" fill="#333" />
    <rect x="120" y="220" width="140" height="10" rx="2" fill="#666" />
    <rect x="150" y="230" width="80" height="5" fill="#555" />
    <rect
      x="165"
      y="160"
      width="50"
      height="40"
      rx="2"
      fill="#fff"
      stroke="#333"
      strokeWidth="2"
    />
    <rect x="170" y="165" width="40" height="25" fill="#e0e0e0" />
    <text x="175" y="180" fontSize="6" fill="#ff5722">
      yondr|ONE
    </text>
    <rect x="230" y="190" width="20" height="30" rx="3" fill="#333" />
    <rect x="233" y="195" width="14" height="20" rx="1" fill="#fff" />
    <circle cx="240" cy="220" r="2" fill="#fff" />
    <path
      d="M250 130 Q270 130, 280 110 Q290 90, 270 80 Q250 70, 230 80 Q220 85, 220 95 Q220 110, 230 120 L225 135 L240 125 Q245 130, 250 130"
      fill="white"
      stroke="#ff5722"
      strokeWidth="2"
    />
    <text x="235" y="95" fontSize="8" fill="#333">
      24/7
    </text>
    <text x="230" y="105" fontSize="8" fill="#333">
       {t("Support" , {ns: ["support"]})}
    </text>
  </svg>
);

export default SupportIllustration;
